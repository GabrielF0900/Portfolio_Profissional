import { Group, MathUtils, Mesh, ShaderMaterial, SphereGeometry } from "three";
import type { SpaceUniforms } from "../space-uniforms";
import worldPositionVertex from "../earth/shaders/world-position.vert.glsl";
import lowCloudsFragment from "./shaders/low-clouds.frag.glsl";

/** Metade do lado do trecho coberto, em graus. */
const HALF_PATCH = 44;
const INITIAL_LONGITUDE = -48;
const CENTER_LATITUDE = 2;

const layers = [
  { radius: 1.0032, patternScale: 0.4, seed: 0 },
  { radius: 1.0088, patternScale: 0.23, seed: 0.47 },
] as const;

/** Nuvens soltas acima do chão: dão profundidade quando a câmera chega perto. */
export class LowClouds {
  readonly object = new Group();

  constructor(private readonly uniforms: SpaceUniforms) {
    this.object.add(...layers.map((layer) => this.createLayer(layer)));
  }

  /** O trecho só muda de lugar enquanto está invisível. */
  update(centerLongitude: number): void {
    this.object.visible = this.uniforms.uProximity.value > 0.01;
    if (this.object.visible) return;
    this.object.rotation.y = MathUtils.degToRad(centerLongitude - INITIAL_LONGITUDE);
  }

  private createLayer({ radius, patternScale, seed }: (typeof layers)[number]): Mesh {
    const geometry = new SphereGeometry(
      radius,
      64,
      64,
      MathUtils.degToRad(INITIAL_LONGITUDE + 90 - HALF_PATCH),
      MathUtils.degToRad(HALF_PATCH * 2),
      MathUtils.degToRad(90 - CENTER_LATITUDE - HALF_PATCH),
      MathUtils.degToRad(HALF_PATCH * 2),
    );
    const layer = new Mesh(
      geometry,
      new ShaderMaterial({
        uniforms: {
          ...this.uniforms,
          uPatternScale: { value: patternScale },
          uSeed: { value: seed },
        },
        transparent: true,
        depthWrite: false,
        vertexShader: worldPositionVertex,
        fragmentShader: `#define PATCH_DEGREES ${HALF_PATCH * 2}.0\n${lowCloudsFragment}`,
      }),
    );
    layer.frustumCulled = false;
    layer.renderOrder = 2;
    return layer;
  }
}
