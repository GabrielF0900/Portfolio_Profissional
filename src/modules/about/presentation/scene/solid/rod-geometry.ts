import { CapsuleGeometry, CylinderGeometry, Quaternion, Vector3, type BufferGeometry } from "three";

export type Point3 = readonly [number, number, number];

const UP = new Vector3(0, 1, 0);

/** Leva uma peça vertical, centrada na origem, para o segmento entre dois pontos. */
function alignToSegment(geometry: BufferGeometry, start: Vector3, end: Vector3): BufferGeometry {
  const direction = end.clone().sub(start).normalize();
  const center = start.clone().add(end).multiplyScalar(0.5);
  geometry.applyQuaternion(new Quaternion().setFromUnitVectors(UP, direction));
  return geometry.translate(center.x, center.y, center.z);
}

/** Vara, mastro ou cabo entre dois pontos. */
export function createRodGeometry(
  from: Point3,
  to: Point3,
  startRadius: number,
  endRadius: number,
): BufferGeometry {
  const start = new Vector3(...from);
  const end = new Vector3(...to);
  const rod = new CylinderGeometry(endRadius, startRadius, start.distanceTo(end), 7);
  return alignToSegment(rod, start, end);
}

/** Braço, perna ou tronco: um cilindro de pontas redondas. */
export function createLimbGeometry(from: Point3, to: Point3, radius: number): BufferGeometry {
  const start = new Vector3(...from);
  const end = new Vector3(...to);
  return alignToSegment(new CapsuleGeometry(radius, start.distanceTo(end), 4, 10), start, end);
}
