import { DoubleSide, Mesh, ShaderMaterial, type Vector3 } from "three";
import { createGeometry } from "@/shared/three/create-geometry";
import type { SalvadorUniforms } from "../salvador-uniforms";
import seagullsFragment from "./shaders/seagulls.frag.glsl";
import seagullsVertex from "./shaders/seagulls.vert.glsl";

const COUNT = 6;
/** Uma asa: três triângulos. A segunda coordenada diz a articulação que se move no shader. */
const WING = [
  [0, 0, 0.1],
  [0.5, 1, 0.06],
  [0.5, 1, -0.06],
  [0, 0, 0.1],
  [0.5, 1, -0.06],
  [0, 0, -0.12],
  [0.5, 1, 0.06],
  [1.05, 2, -0.05],
  [0.5, 1, -0.06],
] as const;

/** Gaivotas em círculos lentos, visíveis quando o dia amanhece. */
export function createSeagulls(uniforms: SalvadorUniforms, center: Vector3, right: Vector3): Mesh {
  const positions: number[] = [];
  const traits: number[] = [];
  for (let gull = 0; gull < COUNT; gull++) {
    const seeds = [Math.random(), Math.random(), 0.7 + Math.random() * 0.6];
    for (const side of [-1, 1]) {
      for (const [x, joint, z] of WING) {
        positions.push(x * side, joint, z);
        traits.push(...seeds, gull);
      }
    }
  }
  const seagulls = new Mesh(
    createGeometry({ position: [positions, 3], aTraits: [traits, 4] }),
    new ShaderMaterial({
      uniforms: { ...uniforms, uCenter: { value: center }, uRight: { value: right } },
      side: DoubleSide,
      transparent: true,
      depthWrite: false,
      vertexShader: seagullsVertex,
      fragmentShader: seagullsFragment,
    }),
  );
  seagulls.frustumCulled = false;
  seagulls.renderOrder = 1;
  return seagulls;
}
