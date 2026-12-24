import {
  DoubleSide,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  ShaderMaterial,
  Float32BufferAttribute,
  type Texture,
} from "three";
import { clamp } from "@/shared/math/interpolation";
import { createSeededRandom } from "@/shared/math/seeded-random";
import type { SalvadorUniforms } from "../salvador-uniforms";
import cloudLayerFragment from "./shaders/cloud-layer.frag.glsl";
import cloudLayerVertex from "./shaders/cloud-layer.vert.glsl";

const LOWEST_VISIBLE_ALTITUDE = 52;
const FADE_ALTITUDES = 44;

interface CloudPuff {
  placement: [x: number, y: number, z: number, size: number];
  variation: [rotation: number, brightness: number];
}

function createPuffs(count: number): CloudPuff[] {
  const random = createSeededRandom(61);
  const puffs = Array.from({ length: count }, (): CloudPuff => ({
    placement: [
      -26 + (random() - 0.5) * 330,
      78 + random() * random() * 66,
      30 + (random() - 0.62) * 470,
      20 + random() * 34,
    ],
    variation: [random() * 6.28, random()],
  }));
  /* de trás para a frente, para a transparência se somar na ordem certa */
  return puffs.sort((a, b) => a.placement[2] - b.placement[2]);
}

function createLayerGeometry(puffs: readonly CloudPuff[]): InstancedBufferGeometry {
  const geometry = new InstancedBufferGeometry();
  const corners = [-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0];
  const placements = new Float32Array(puffs.flatMap(({ placement }) => placement));
  const variations = new Float32Array(puffs.flatMap(({ variation }) => variation));
  geometry.setAttribute("position", new Float32BufferAttribute(corners, 3));
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  geometry.setAttribute("aPlacement", new InstancedBufferAttribute(placements, 4));
  geometry.setAttribute("aVariation", new InstancedBufferAttribute(variations, 2));
  geometry.instanceCount = puffs.length;
  return geometry;
}

/** Nuvens que a câmera atravessa ao chegar e ao partir. */
export class CloudLayer {
  readonly object: Mesh<InstancedBufferGeometry, ShaderMaterial>;
  private readonly opacity = { value: 0 };

  constructor(uniforms: SalvadorUniforms, puffTexture: Texture, isCompact: boolean) {
    this.object = new Mesh(
      createLayerGeometry(createPuffs(isCompact ? 46 : 84)),
      new ShaderMaterial({
        uniforms: { ...uniforms, uPuffMap: { value: puffTexture }, uOpacity: this.opacity },
        transparent: true,
        depthWrite: false,
        side: DoubleSide,
        vertexShader: cloudLayerVertex,
        fragmentShader: cloudLayerFragment,
      }),
    );
    this.object.frustumCulled = false;
    this.object.renderOrder = 9;
  }

  update(cameraAltitude: number): void {
    this.opacity.value = clamp((cameraAltitude - LOWEST_VISIBLE_ALTITUDE) / FADE_ALTITUDES);
    this.object.visible = this.opacity.value > 0;
  }
}
