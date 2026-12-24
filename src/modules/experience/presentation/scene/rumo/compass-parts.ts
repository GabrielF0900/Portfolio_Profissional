import {
  BoxGeometry,
  ConeGeometry,
  CylinderGeometry,
  SphereGeometry,
  TorusGeometry,
  type BufferGeometry,
} from "three";
import type { ColoredPart, Rgb } from "@/shared/three/merge-colored-geometries";
import { placed, rotated } from "@/shared/three/station/part-geometry";
import { stationColors } from "@/shared/three/station/station-colors";

const { steel, darkSteel, cyanLight } = stationColors;
const AREA_LINE_COLOR: Rgb = [0.5, 0.9, 1.4];
const AREA_COUNT = 6;

/** Peça na borda de um círculo, apontada para fora. */
function placeOnCircle<G extends BufferGeometry>(
  geometry: G,
  angle: number,
  radius: number,
  z = 0,
): G {
  return placed(
    rotated(geometry, 0, 0, angle),
    Math.cos(angle) * radius,
    Math.sin(angle) * radius,
    z,
  );
}

/** Doze emendas escuras no aro. */
function getRimColor(x: number, y: number): Rgb {
  const segment = (Math.atan2(y, x) / Math.PI) * 6;
  return Math.abs(segment - Math.round(segment)) < 0.035 ? darkSteel : steel;
}

export function createDialParts(): ColoredPart[] {
  const areaLines = Array.from({ length: AREA_COUNT }, (_, i): ColoredPart => {
    const angle = (i * Math.PI) / 3 + Math.PI / 6;
    return {
      geometry: placeOnCircle(new BoxGeometry(0.38, 0.008, 0.01), angle, 0.4, -0.006),
      color: AREA_LINE_COLOR,
    };
  });
  const tickMarks = Array.from({ length: 72 }, (_, i): ColoredPart => {
    const mark = new BoxGeometry(i % 6 ? 0.018 : 0.04, 0.006, 0.008);
    return {
      geometry: placeOnCircle(mark, (i / 72) * 2 * Math.PI, 0.632, 0.034),
      color: [1.3, 1.5, 1.8],
    };
  });
  const backPlate = rotated(new CylinderGeometry(0.655, 0.655, 0.03, 80), Math.PI / 2);
  return [
    { geometry: new TorusGeometry(0.66, 0.034, 18, 120), color: getRimColor },
    { geometry: new TorusGeometry(0.6, 0.008, 8, 110), color: cyanLight },
    { geometry: new TorusGeometry(0.2, 0.008, 8, 60), color: AREA_LINE_COLOR },
    { geometry: placed(backPlate, 0, 0, -0.03), color: [0.045, 0.085, 0.23] },
    ...areaLines,
    ...tickMarks,
  ];
}

export function createOuterRingParts(): ColoredPart[] {
  const markers = Array.from({ length: 24 }, (_, i): ColoredPart => {
    const isMain = i % 6 === 0;
    const marker = new BoxGeometry(isMain ? 0.05 : 0.022, isMain ? 0.022 : 0.01, 0.012);
    return {
      geometry: placeOnCircle(marker, (i * Math.PI) / 12, 0.755),
      color: isMain ? [2, 1.1, 0.45] : cyanLight,
    };
  });
  return [
    { geometry: new TorusGeometry(0.755, 0.0075, 8, 120), color: [0.55, 0.62, 0.78] },
    ...markers,
  ];
}

function createPointerCone(direction: 1 | -1): ConeGeometry {
  const cone = new ConeGeometry(0.062, 0.5, 4, 1);
  cone.scale(1, 1, 0.34);
  if (direction < 0) cone.rotateZ(Math.PI);
  return placed(cone, 0, direction * 0.25, 0);
}

export function createNeedleParts(): ColoredPart[] {
  return [
    { geometry: createPointerCone(1), color: [1.35, 0.58, 0.24] },
    { geometry: createPointerCone(-1), color: [0.72, 0.78, 0.88] },
    { geometry: new SphereGeometry(0.045, 16, 12), color: [0.85, 0.88, 0.94] },
    { geometry: new TorusGeometry(0.062, 0.007, 8, 36), color: [2, 1.1, 0.5] },
  ];
}
