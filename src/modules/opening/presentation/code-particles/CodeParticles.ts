import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Points,
  ShaderMaterial,
  Vector3,
  type IUniform,
} from "three";
import { createSeededRandom } from "@/shared/math/seeded-random";
import type { Viewport } from "@/shared/three/frame-context";
import { paintName } from "../name-lettering/paint-name";
import { paintCode } from "./paint-code";
import { sampleDrawing } from "./sample-drawing";
import { samplePlanet, type PlanetMaps } from "./sample-planet";
import particlesFragment from "./shaders/code-particles.frag.glsl";
import particlesVertex from "./shaders/code-particles.vert.glsl";

export interface CodeParticlesOptions {
  /** Uniforms do espaço: a luz do Sol e a câmera iluminam as partículas no planeta. */
  spaceUniforms: Record<string, IUniform>;
  planetMaps: PlanetMaps;
  viewport: Viewport;
  codeFontFamily: string;
  isCompact: boolean;
}

/** As mesmas partículas formam o código, depois o nome e, por fim, o planeta. */
export class CodeParticles {
  readonly object: Points<BufferGeometry, ShaderMaterial>;
  private readonly count: number;
  private readonly codeFontFamily: string;

  constructor(options: CodeParticlesOptions) {
    this.count = options.isCompact ? 42000 : 90000;
    this.codeFontFamily = options.codeFontFamily;
    this.object = new Points(
      this.createGeometry(options.planetMaps),
      new ShaderMaterial({
        uniforms: {
          ...options.spaceUniforms,
          uCodeReveal: { value: 0 },
          uNameProgress: { value: 0 },
          uPlanetProgress: { value: 0 },
          uNameSharpness: { value: 0 },
          uPixelScale: { value: 1 },
          uScreenPlane: { value: new Vector3() },
          uPlanetPointScale: { value: 1 },
          uInverseAspect: { value: 1 },
        },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        vertexShader: particlesVertex,
        fragmentShader: particlesFragment,
      }),
    );
    this.object.frustumCulled = false;
    this.object.renderOrder = 3;
    this.resize(options.viewport);
  }

  get uniforms() {
    return this.object.material.uniforms;
  }

  /** O código e o nome dependem do tamanho da tela, então são refeitos quando ele muda. */
  resize(viewport: Viewport): void {
    const random = createSeededRandom(9);
    const { geometry } = this.object;
    const codePositions = sampleDrawing(
      (context) => paintCode(context, viewport, this.codeFontFamily),
      viewport,
      this.count,
      random,
    );
    const namePositions = sampleDrawing(
      (context) => paintName(context, viewport, { hasAccent: false }),
      viewport,
      this.count,
      random,
    );
    geometry.setAttribute("aCodePosition", new BufferAttribute(codePositions, 3));
    geometry.setAttribute("aNamePosition", new BufferAttribute(namePositions, 3));
  }

  private createGeometry(planetMaps: PlanetMaps): BufferGeometry {
    const random = createSeededRandom(17);
    const { positions, surfaceKinds } = samplePlanet(planetMaps, this.count, random);
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(positions, 3));
    geometry.setAttribute("aSurfaceKind", new BufferAttribute(surfaceKinds, 1));
    geometry.setAttribute(
      "aRandom",
      new BufferAttribute(Float32Array.from({ length: this.count * 4 }, random), 4),
    );
    return geometry;
  }
}
