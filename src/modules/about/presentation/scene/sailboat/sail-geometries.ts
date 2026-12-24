import type { BufferGeometry } from "three";
import { lerp } from "@/shared/math/interpolation";
import { createGeometry } from "@/shared/three/create-geometry";
import type { Point3 } from "../solid/rod-geometry";

interface Surface {
  points: number[];
  surfaceUvs: number[];
}

const CELL_CORNERS = [
  [0, 0],
  [1, 0],
  [1, 1],
  [0, 0],
  [1, 1],
  [0, 1],
] as const;

function lerpPoint(start: Point3, end: Point3, progress: number): Point3 {
  return [
    lerp(start[0], end[0], progress),
    lerp(start[1], end[1], progress),
    lerp(start[2], end[2], progress),
  ];
}

/** Malha de um pano, a partir da função que leva (u, v) a um ponto. */
function createSurface(
  getPoint: (u: number, v: number) => Point3,
  columns: number,
  rows: number,
): Surface {
  const points: number[] = [];
  const surfaceUvs: number[] = [];
  for (let column = 0; column < columns; column++) {
    for (let row = 0; row < rows; row++) {
      for (const [cornerU, cornerV] of CELL_CORNERS) {
        const u = (column + cornerU) / columns;
        const v = (row + cornerV) / rows;
        points.push(...getPoint(u, v));
        surfaceUvs.push(u, v);
      }
    }
  }
  return { points, surfaceUvs };
}

/** Vela principal, presa ao mastro, e vela de proa. */
export function createSailsGeometry(): BufferGeometry {
  const mainSail = createSurface(
    (u, v) =>
      lerpPoint(
        lerpPoint([0.22, 0.95, 0], [-1.88, 1.02, 0.28], u),
        lerpPoint([0.19, 2.7, 0], [-1.26, 3.82, 0.17], u),
        v,
      ),
    18,
    16,
  );
  const jib = createSurface(
    (u, v) => lerpPoint(lerpPoint([2.36, 0.98, 0], [0.42, 0.98, 0.1], u), [0.24, 3.45, 0], v),
    12,
    14,
  );
  const isJib = [
    ...mainSail.points.flatMap((_, i) => (i % 3 ? [] : [0])),
    ...jib.points.flatMap((_, i) => (i % 3 ? [] : [1])),
  ];
  return createGeometry({
    position: [[...mainSail.points, ...jib.points], 3],
    aSailUv: [[...mainSail.surfaceUvs, ...jib.surfaceUvs], 2],
    aIsJib: [isJib, 1],
  });
}

/** Flâmula no alto do mastro. */
export function createPennantGeometry(): BufferGeometry {
  const { points, surfaceUvs } = createSurface(
    (u, v) => [0.18 - u * 0.62, 4 + (v - 0.5) * 0.24 * (1 - u * 0.75), 0],
    10,
    1,
  );
  return createGeometry({ position: [points, 3], aPennantUv: [surfaceUvs, 2] });
}
