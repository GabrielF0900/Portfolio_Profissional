import { IcosahedronGeometry, Vector3 } from "three";

const CRATER_COUNT = 16;

interface Crater {
  center: Vector3;
  radius: number;
}

function createSineRandom(seed: number): () => number {
  let value = seed;
  return () => {
    value = Math.sin(value * 127.1 + 311.7) * 43758.5453;
    value -= Math.floor(value);
    return value;
  };
}

function craterHeight(point: Vector3, { center, radius }: Crater): number {
  const distance = point.distanceTo(center) / radius;
  if (distance >= 1.35) return 0;
  const depth =
    distance < 1
      ? (distance * distance - 1) * 0.8 + 0.1
      : 0.1 * (1 - (distance - 1) / 0.35);
  return radius * 0.34 * depth;
}

function surfaceWaves({ x, y, z }: Vector3, seed: number): number {
  return (
    0.13 * Math.sin(x * 3.1 + seed) * Math.cos(y * 2.7 + seed * 2) +
    0.08 * Math.sin(z * 6.3 + x * 4.1 + seed) +
    0.035 * Math.sin(y * 14 + z * 11)
  );
}

/** Rocha irregular e com crateras, sempre igual para a mesma semente. */
export function createRockGeometry(seed: number, detail: number): IcosahedronGeometry {
  const geometry = new IcosahedronGeometry(1, detail);
  const random = createSineRandom(seed);
  const craters = Array.from({ length: CRATER_COUNT }, () => ({
    center: new Vector3(random() * 2 - 1, random() * 2 - 1, random() * 2 - 1).normalize(),
    radius: 0.16 + random() * 0.34,
  }));
  const stretch = new Vector3(1.25 + random() * 0.4, 0.8 + random() * 0.2, 0.72 + random() * 0.25);

  const positions = geometry.attributes.position;
  const point = new Vector3();
  for (let i = 0; i < positions.count; i++) {
    point.fromBufferAttribute(positions, i).normalize();
    const cratersHeight = craters.reduce((sum, crater) => sum + craterHeight(point, crater), 0);
    point.multiplyScalar(1 + surfaceWaves(point, seed) + cratersHeight).multiply(stretch);
    positions.setXYZ(i, point.x, point.y, point.z);
  }
  geometry.computeVertexNormals();
  return geometry;
}
