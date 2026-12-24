import { Vector3, type BufferGeometry } from "three";
import { createGeometry } from "@/shared/three/create-geometry";

const SEGMENT_RADIUS = 0.052;
const SEGMENT_SPACING = 0.0535;
/** Curvatura do espelho: quanto mais longe do centro, mais o segmento se inclina. */
const CURVATURE = 0.42;
const SEGMENT_COUNT = 18;

/** Contorno de cada segmento, de dentro para fora: borda do vidro, chanfro e lateral. */
const contours = [
  { scale: 0.93, depth: 0, outwardTilt: 0, reflectance: 1 },
  { scale: 1, depth: -0.0025, outwardTilt: 0.9, reflectance: 0.2 },
  { scale: 1, depth: -0.014, outwardTilt: 3, reflectance: 0 },
] as const;

/** Centros dos 18 hexágonos: anéis de 6 e de 12 em volta de um centro vazio. */
function listSegmentCenters(): { x: number; y: number }[] {
  const centers: { x: number; y: number }[] = [];
  for (let column = -2; column <= 2; column++) {
    for (let row = -2; row <= 2; row++) {
      const isCenter = column === 0 && row === 0;
      if (Math.abs(column + row) > 2 || isCenter) continue;
      centers.push({
        x: SEGMENT_SPACING * 1.5 * column,
        y: SEGMENT_SPACING * Math.sqrt(3) * (row + column / 2),
      });
    }
  }
  return centers;
}

/** Espelho primário do James Webb. `aColor` guarda reflexo, borda e número do segmento. */
export function createPrimaryMirrorGeometry(): BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  listSegmentCenters().forEach(({ x, y }, segment) => {
    const slope = 2 * CURVATURE;
    const centerZ = (x * x + y * y) * CURVATURE;
    /* cada segmento fica um pouco desalinhado e reflete um pedaço diferente do céu */
    const facing = new Vector3(
      -x * slope + Math.sin(segment * 2.3) * 0.035,
      -y * slope + Math.cos(segment * 3.1) * 0.035,
      1,
    ).normalize();
    const firstVertex = positions.length / 3;
    const addVertex = (
      offsetX: number,
      offsetY: number,
      depth: number,
      normal: Vector3,
      surface: readonly [reflectance: number, edge: number],
    ) => {
      positions.push(
        x + offsetX,
        y + offsetY,
        centerZ + depth + (offsetX * x + offsetY * y) * slope,
      );
      normals.push(normal.x, normal.y, normal.z);
      colors.push(...surface, segment / SEGMENT_COUNT);
    };

    addVertex(0, 0, 0, facing, [1, 0]);
    for (const { scale, depth, outwardTilt, reflectance } of contours) {
      for (let corner = 0; corner < 6; corner++) {
        const angle = (corner * Math.PI) / 3;
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        const normal = new Vector3(
          facing.x + cos * outwardTilt,
          facing.y + sin * outwardTilt,
          facing.z,
        ).normalize();
        const radius = SEGMENT_RADIUS * scale;
        addVertex(cos * radius, sin * radius, depth, normal, [reflectance, 1]);
      }
    }
    for (let corner = 0; corner < 6; corner++) {
      const next = (corner + 1) % 6;
      indices.push(firstVertex, firstVertex + 1 + corner, firstVertex + 1 + next);
      for (const ring of [firstVertex + 1, firstVertex + 7]) {
        indices.push(ring + corner, ring + 6 + corner, ring + 6 + next);
        indices.push(ring + corner, ring + 6 + next, ring + next);
      }
    }
  });

  const geometry = createGeometry({
    position: [positions, 3],
    normal: [normals, 3],
    aColor: [colors, 3],
  });
  geometry.setIndex(indices);
  return geometry;
}
