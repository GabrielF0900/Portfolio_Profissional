import {
  Euler,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  Quaternion,
  Vector3,
  type BufferGeometry,
  type Material,
} from "three";

/** Lugar de cada cópia de um objeto. */
export interface Placement {
  x: number;
  y?: number;
  z: number;
  /** Giro em volta do eixo vertical, em radianos. */
  turn?: number;
  scale?: readonly [number, number, number];
  /** De 0 a 1: varia cor, movimento ou ritmo entre as cópias. */
  seed?: number;
}

/** Fração da proporção áurea: espalha as sementes sem repetição visível. */
const GOLDEN_STEP = 0.618;
const NO_SCALE = [1, 1, 1] as const;

/** Muitas cópias da mesma peça, desenhadas de uma vez só. */
export function createInstances(
  geometry: BufferGeometry,
  material: Material,
  placements: readonly Placement[],
): InstancedMesh {
  const instances = new InstancedMesh(geometry, material, placements.length);
  const seeds = Float32Array.from(
    placements,
    ({ seed }, index) => seed ?? (index * GOLDEN_STEP) % 1,
  );
  geometry.setAttribute("aSeed", new InstancedBufferAttribute(seeds, 1));
  const matrix = new Matrix4();
  const rotation = new Quaternion();
  placements.forEach(({ x, y = 0, z, turn = 0, scale = NO_SCALE }, index) => {
    rotation.setFromEuler(new Euler(0, turn, 0));
    matrix.compose(new Vector3(x, y, z), rotation, new Vector3(...scale));
    instances.setMatrixAt(index, matrix);
  });
  return instances;
}
