import type { ColoredPart, Rgb } from "@/shared/three/merge-colored-geometries";
import { createBox } from "../../box-geometry";
import { FACADE_Z } from "../../datacenter-layout";
import { arrivalColors } from "../arrival-colors";

/** Medidas do prédio, em metros. */
export const BUILDING = { halfWidth: 21, height: 9.4, backZ: -46, halfEntrance: 3.2 } as const;
const { wall, darkWall, metal, blueLight, amberLight } = arrivalColors;
const CANOPY_LIGHT: Rgb = [1.5, 1.8, 2.3];

type Box = Parameters<typeof createBox>;
const part = (color: Rgb, ...box: Box): ColoredPart => ({ geometry: createBox(...box), color });

function createShell(): ColoredPart[] {
  const { halfWidth, height, backZ } = BUILDING;
  const length = FACADE_Z - backZ;
  const middleZ = (FACADE_Z + backZ) / 2;
  return [
    part(wall, halfWidth * 2, 0.5, length, 0, height - 0.25, middleZ),
    part(wall, 0.5, height, length, -halfWidth + 0.25, height / 2, middleZ),
    part(wall, 0.5, height, length, halfWidth - 0.25, height / 2, middleZ),
    part(wall, halfWidth * 2, height, 0.5, 0, height / 2, backZ),
  ];
}

/** Metade da fachada: paredes em volta das janelas, brises verticais e linhas de luz. */
function createFacadeSide(side: 1 | -1): ColoredPart[] {
  const { halfWidth, height, halfEntrance } = BUILDING;
  const width = halfWidth - halfEntrance;
  const x = (side * (halfWidth + halfEntrance + 0.2)) / 2;
  const parts = [
    part(darkWall, width - 0.2, 1, 0.6, x, 0.5, 13.7),
    part(wall, width - 0.2, height - 5.2, 0.6, x, (height + 5.2) / 2, 13.7),
    part(wall, 1.6, 5, 0.6, side * (halfEntrance + 1), 2.6, 13.7),
    part(wall, 1.2, 5, 0.6, side * (halfWidth - 0.6), 2.6, 13.7),
    part(amberLight, width - 1, 0.1, 0.12, (side * (halfWidth + halfEntrance)) / 2, 5.32, 14.1),
    part(blueLight, 0.1, height, 0.1, side * (halfWidth + 0.02), height / 2, 14.02),
    part(blueLight, 0.1, 0.12, 56, side * (halfWidth + 0.06), height - 0.9, -16),
  ];
  for (let index = 0; index < 9; index++) {
    const finX = side * (7.35 + index * 1.65);
    parts.push(
      part(metal, 0.16, height + 0.5, 0.85, finX, height / 2 + 0.2, 14.25),
      part(blueLight, 0.045, height - 1.2, 0.03, finX, height / 2 + 0.2, 14.69),
    );
  }
  for (let z = 8; z > -44; z -= 4.2) {
    parts.push(part(metal, 0.36, height - 1.4, 0.5, side * (halfWidth + 0.14), height / 2, z));
  }
  return parts;
}

/** Marquise com luz embaixo e dois pilares de cada lado da porta. */
function createEntrance(): ColoredPart[] {
  const { halfWidth, height, halfEntrance } = BUILDING;
  const width = halfEntrance * 2;
  return [
    part(wall, width + 0.4, height - 3.3, 0.6, 0, (height + 3.3) / 2, 13.7),
    part(metal, width + 1.1, 0.34, 4.8, 0, 3.75, 16),
    part(amberLight, width + 1.1, 0.16, 0.12, 0, 3.75, 18.44),
    part(CANOPY_LIGHT, width - 0.6, 0.03, 3.4, 0, 3.565, 16.1),
    part(darkWall, halfWidth * 2 + 0.5, 0.45, 0.8, 0, height + 0.1, 13.75),
    ...[-1, 1].flatMap((side) => [
      part(metal, 0.3, 3.6, 4.4, side * (halfEntrance + 0.25), 1.8, 16),
      part(blueLight, 0.12, 3.4, 0.12, side * (halfEntrance + 0.02), 1.7, 18.16),
    ]),
  ];
}

export function createBuildingParts(): ColoredPart[] {
  return [...createShell(), ...createFacadeSide(-1), ...createFacadeSide(1), ...createEntrance()];
}
