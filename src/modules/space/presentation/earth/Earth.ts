import {
  AdditiveBlending,
  BackSide,
  Group,
  Mesh,
  ShaderMaterial,
  SphereGeometry,
  Texture,
  type WebGLRenderer,
} from "three";
import { ReducedResolutionLayer } from "@/shared/three/reduced-resolution/ReducedResolutionLayer";
import { loadWrappingTexture } from "@/shared/three/texture-loader";
import type { SpaceUniforms } from "../space-uniforms";
import atmosphereFragment from "./shaders/atmosphere.frag.glsl";
import auroraChunk from "./shaders/aurora.chunk.glsl";
import earthFragment from "./shaders/earth.frag.glsl";
import worldPositionVertex from "./shaders/world-position.vert.glsl";

const ATMOSPHERE_RADIUS = 1.2;

/** O planeta: dia, noite, nuvens, relevo, auroras e atmosfera. */
export class Earth {
  readonly object = new Group();
  /** O chão é a parte mais cara da viagem inteira, por isso tem a própria resolução. */
  readonly surface: ReducedResolutionLayer;
  private readonly surfaceMaterial: ShaderMaterial;

  constructor(uniforms: SpaceUniforms, isCompact: boolean) {
    const emptyTexture = new Texture();
    this.surfaceMaterial = new ShaderMaterial({
      uniforms: {
        ...uniforms,
        uDayMap: { value: emptyTexture },
        uCloudMap: { value: emptyTexture },
        uNightLightsMap: { value: emptyTexture },
        uReliefMap: { value: emptyTexture },
      },
      vertexShader: worldPositionVertex,
      fragmentShader: auroraChunk + earthFragment,
    });

    const geometry = new SphereGeometry(1, isCompact ? 128 : 256, isCompact ? 88 : 160);
    geometry.rotateY(-Math.PI / 2);
    const surface = new Mesh(geometry, this.surfaceMaterial);
    surface.frustumCulled = false;
    this.surface = new ReducedResolutionLayer({
      content: surface,
      silhouette: geometry,
      isOpaque: true,
      renderOrder: 1,
    });

    this.object.add(this.surface.object, this.createAtmosphere(uniforms));
  }

  async loadTextures(
    renderer: WebGLRenderer,
    onTextureReady: () => Promise<void>,
  ): Promise<void> {
    const { uNightLightsMap, uDayMap, uCloudMap, uReliefMap } = this.surfaceMaterial.uniforms;
    const maps = [
      { uniform: uNightLightsMap, file: "night-lights", anisotropy: 4 },
      { uniform: uDayMap, file: "day", anisotropy: 4 },
      { uniform: uCloudMap, file: "clouds", anisotropy: 2 },
      { uniform: uReliefMap, file: "relief", anisotropy: 2 },
    ];
    await Promise.all(
      maps.map(async ({ uniform, file, anisotropy }) => {
        const url = `/textures/earth/${file}.webp`;
        uniform.value = await loadWrappingTexture(renderer, url, anisotropy);
        await onTextureReady();
      }),
    );
  }

  private createAtmosphere(uniforms: SpaceUniforms): Mesh {
    const atmosphere = new Mesh(
      new SphereGeometry(ATMOSPHERE_RADIUS, 64, 48),
      new ShaderMaterial({
        uniforms: { ...uniforms },
        transparent: true,
        depthWrite: false,
        side: BackSide,
        blending: AdditiveBlending,
        vertexShader: worldPositionVertex,
        fragmentShader: auroraChunk + atmosphereFragment,
      }),
    );
    atmosphere.renderOrder = 2;
    return atmosphere;
  }
}
