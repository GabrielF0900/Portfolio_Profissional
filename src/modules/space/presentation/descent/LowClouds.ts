import { Group, MathUtils, Mesh, Quaternion, ShaderMaterial, SphereGeometry, Vector3 } from "three";
import { toGlobePosition, type GeographicPoint } from "@/shared/three/geographic-coordinates";
import { ReducedResolutionLayer } from "@/shared/three/reduced-resolution/ReducedResolutionLayer";
import type { SpaceUniforms } from "../space-uniforms";
import worldPositionVertex from "../earth/shaders/world-position.vert.glsl";
import lowCloudsFragment from "./shaders/low-clouds.frag.glsl";

/** Metade do lado do trecho coberto, em graus. */
const HALF_PATCH = 44;
const INITIAL_CENTER: GeographicPoint = { latitude: 2, longitude: -48 };
const NORTH = new Vector3(0, 1, 0);
/** Eixo que leva o centro do trecho para o norte ou para o sul. */
const LATITUDE_AXIS = toGlobePosition({ ...INITIAL_CENTER, latitude: 0 }).cross(NORTH).normalize();

/** De baixo para cima. */
const layers = [
  { radius: 1.0032, patternScale: 0.4, seed: 0 },
  { radius: 1.0088, patternScale: 0.23, seed: 0.47 },
] as const;

/** Nuvens soltas acima do chão: dão profundidade quando a câmera chega perto. */
export class LowClouds {
  readonly layer: ReducedResolutionLayer;
  private readonly content = new Group();

  constructor(private readonly uniforms: SpaceUniforms) {
    const meshes = layers.map((layer, index) => this.createLayer(layer, index));
    this.content.add(...meshes);
    this.layer = new ReducedResolutionLayer({
      content: this.content,
      silhouette: meshes[meshes.length - 1].geometry,
      isOpaque: false,
      renderOrder: 2,
    });
  }

  get object() {
    return this.layer.object;
  }

  /** O trecho só muda de lugar enquanto está invisível. */
  update({ latitude, longitude }: GeographicPoint): void {
    this.object.visible = this.uniforms.uProximity.value > 0.01;
    if (this.object.visible) return;
    const eastward = MathUtils.degToRad(longitude - INITIAL_CENTER.longitude);
    const northward = MathUtils.degToRad(latitude - INITIAL_CENTER.latitude);
    this.content.quaternion
      .setFromAxisAngle(NORTH, eastward)
      .multiply(new Quaternion().setFromAxisAngle(LATITUDE_AXIS, northward));
    this.object.quaternion.copy(this.content.quaternion);
  }

  private createLayer(
    { radius, patternScale, seed }: (typeof layers)[number],
    renderOrder: number,
  ): Mesh {
    const geometry = new SphereGeometry(
      radius,
      64,
      64,
      MathUtils.degToRad(INITIAL_CENTER.longitude + 90 - HALF_PATCH),
      MathUtils.degToRad(HALF_PATCH * 2),
      MathUtils.degToRad(90 - INITIAL_CENTER.latitude - HALF_PATCH),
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
    layer.renderOrder = renderOrder;
    return layer;
  }
}
