import { BoxGeometry, CylinderGeometry, SphereGeometry } from "three";
import type { ColoredPart } from "@/shared/three/merge-colored-geometries";
import { placed, rotated } from "@/shared/three/station/part-geometry";
import { stationColors } from "@/shared/three/station/station-colors";
import { createAntennaParts } from "../satellite/antenna-parts";
import { satelliteColors } from "../satellite/satellite-colors";

export interface SatelliteBody {
  metal: ColoredPart[];
  goldFoil: ColoredPart[];
  /** Inclinação de repouso, em radianos. */
  roll: number;
}

const BODY_Z = -0.26;
const RIB_RADIUS = 0.33;

/** Corpo quadrado, com cantoneiras, motor e quatro janelas acesas. */
export function createBoxBody(): SatelliteBody {
  const { steel, darkSteel, windowLight } = stationColors;
  const corners = [-1, 1].flatMap((x) => [-1, 1].map((y) => ({ x, y })));
  const engine = rotated(new CylinderGeometry(0.09, 0.13, 0.1, 20), Math.PI / 2);

  return {
    roll: 0,
    goldFoil: [
      { geometry: placed(new BoxGeometry(0.6, 0.52, 0.36), 0, 0, BODY_Z), color: satelliteColors.gold },
    ],
    metal: [
      ...corners.map(({ x, y }) => ({
        geometry: placed(new BoxGeometry(0.018, 0.018, 0.38), x * 0.305, y * 0.265, BODY_Z),
        color: steel,
      })),
      ...corners.map(({ x, y }) => ({
        geometry: placed(new BoxGeometry(0.05, 0.05, 0.02), x * 0.2, y * 0.27, -0.18),
        color: windowLight,
      })),
      { geometry: placed(engine, 0, 0, -0.49), color: darkSteel },
      ...createAntennaParts(0.06, 0.34, BODY_Z),
    ],
  };
}

/** Corpo cilíndrico, com nervuras em volta e uma haste de sinal. */
export function createCylinderBody(): SatelliteBody {
  const { steel, cyanLight } = stationColors;
  const createDisc = (radius: number, length: number, z: number) =>
    placed(rotated(new CylinderGeometry(radius, radius, length, 32), Math.PI / 2), 0, 0, z);
  const ribs = Array.from({ length: 12 }, (_, index): ColoredPart => {
    const angle = (index * Math.PI) / 6;
    return {
      geometry: placed(
        new BoxGeometry(0.022, 0.022, 0.3),
        Math.cos(angle) * RIB_RADIUS,
        Math.sin(angle) * RIB_RADIUS,
        BODY_Z,
      ),
      color: index % 3 === 0 ? cyanLight : satelliteColors.white,
    };
  });
  const whip = rotated(new CylinderGeometry(0.004, 0.004, 0.42, 6), 0, 0, 0.5);

  return {
    roll: 0.12,
    goldFoil: [{ geometry: createDisc(RIB_RADIUS - 0.01, 0.34, BODY_Z), color: satelliteColors.gold }],
    metal: [
      { geometry: createDisc(RIB_RADIUS + 0.005, 0.05, -0.12), color: steel },
      { geometry: createDisc(RIB_RADIUS + 0.005, 0.05, -0.42), color: steel },
      ...ribs,
      ...createAntennaParts(-0.04, 0.34, BODY_Z),
      { geometry: placed(whip, 0.2, 0.34, BODY_Z), color: steel },
      {
        geometry: placed(new SphereGeometry(0.013, 8, 6), 0.1, 0.525, BODY_Z),
        color: satelliteColors.redLight,
      },
    ],
  };
}
