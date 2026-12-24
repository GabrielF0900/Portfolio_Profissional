import { CylinderGeometry, SphereGeometry } from "three";
import type { ColoredPart } from "@/shared/three/merge-colored-geometries";
import { placed, rotated } from "@/shared/three/station/part-geometry";
import { stationColors } from "@/shared/three/station/station-colors";
import { satelliteColors } from "./satellite-colors";

const TILT_X = -0.55;
const TILT_Z = 0.35;

/** Antena parabólica com o receptor aceso no foco. */
export function createAntennaParts(x: number, y: number, z: number): ColoredPart[] {
  const dish = new SphereGeometry(0.13, 28, 10, 0, 2 * Math.PI, 0, 0.95).rotateX(Math.PI);
  const receiverArm = new CylinderGeometry(0.004, 0.004, 0.13, 6);
  return [
    {
      geometry: placed(rotated(dish, TILT_X, 0, TILT_Z), x, y + 0.12, z),
      color: satelliteColors.white,
    },
    {
      geometry: placed(rotated(receiverArm, TILT_X, 0, TILT_Z), x - 0.02, y + 0.08, z - 0.03),
      color: stationColors.steel,
    },
    {
      geometry: placed(new SphereGeometry(0.014, 10, 8), x - 0.045, y + 0.135, z - 0.06),
      color: satelliteColors.amberLight,
    },
    {
      geometry: placed(new CylinderGeometry(0.012, 0.016, 0.08, 8), x, y - 0.02, z),
      color: stationColors.darkSteel,
    },
  ];
}
