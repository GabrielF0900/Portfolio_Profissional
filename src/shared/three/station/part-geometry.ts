import {
  CatmullRomCurve3,
  TubeGeometry,
  Vector3,
  type BufferGeometry,
} from "three";

type Point3 = readonly [number, number, number];

export function rotated<G extends BufferGeometry>(geometry: G, x: number, y = 0, z = 0): G {
  return geometry.rotateX(x).rotateY(y).rotateZ(z);
}

export function placed<G extends BufferGeometry>(geometry: G, x: number, y: number, z: number): G {
  return geometry.translate(x, y, z);
}

/** Tubo suave que passa por todos os pontos. */
export function createTubeThrough(
  points: readonly Point3[],
  radius: number,
  segments = 40,
): TubeGeometry {
  const curve = new CatmullRomCurve3(points.map((point) => new Vector3(...point)));
  return new TubeGeometry(curve, segments, radius, 8);
}
