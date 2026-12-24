import { CylinderGeometry, LatheGeometry, Vector2 } from "three";
import type { ColoredPart } from "@/shared/three/merge-colored-geometries";
import { placed, rotated } from "@/shared/three/station/part-geometry";
import { box, cylinder, dome, ring, sphere } from "@/shared/three/station/solid-shapes";
import { pieceColors as colors } from "./piece-colors";

const BELL_PROFILE = [
  [0, 0.17],
  [0.03, 0.165],
  [0.052, 0.135],
  [0.06, 0.085],
  [0.074, 0.045],
  [0.092, 0.028],
  [0.088, 0.02],
  [0, 0.022],
] as const;
const CAMERA_TILT = -0.18;
const CAMERA_TURN = -0.35;

export function createPersonParts(): ColoredPart[] {
  return [
    sphere(0.05, [0, 0.205, 0], colors.white),
    dome(0.09, [0, 0.035, 0], [0.42, 0.66, 1.05], [1, 1.15, 0.72]),
  ];
}

/** Câmera de segurança em um poste. */
export function createCameraParts(): ColoredPart[] {
  const lensHood = rotated(
    new CylinderGeometry(0.03, 0.03, 0.035, 20),
    0,
    0,
    Math.PI / 2 + CAMERA_TILT,
  ).rotateY(CAMERA_TURN);
  return [
    cylinder([0.008, 0.008, 0.13], [-0.02, 0.08, 0], colors.steel, { sides: 10 }),
    cylinder([0.04, 0.045, 0.012], [-0.02, 0.018, 0], colors.darkSteel, { sides: 20 }),
    box([0.16, 0.07, 0.075], [0, 0.175, 0], colors.white, {
      turn: [0, CAMERA_TURN, CAMERA_TILT],
    }),
    { geometry: placed(lensHood, 0.088, 0.16, 0.032), color: colors.darkSteel },
    sphere(0.019, [0.105, 0.157, 0.039], [0.4, 1.1, 2]),
  ];
}

export function createNotificationParts(): ColoredPart[] {
  const profile = BELL_PROFILE.map(([radius, height]) => new Vector2(radius, height));
  return [
    { geometry: placed(new LatheGeometry(profile, 32), 0, 0.045, 0), color: colors.pink },
    sphere(0.021, [0, 0.048, 0], colors.warmLight),
    ring([0.016, 0.005], [0, 0.228, 0], colors.white),
  ];
}

/** Lupa sobre uma pessoa, para a análise de imagens. */
export function createImageAnalysisParts(): ColoredPart[] {
  return [
    ring([0.066, 0.012], [-0.012, 0.155, 0], colors.teal),
    cylinder([0.062, 0.062, 0.006], [-0.012, 0.155, 0], [0.14, 0.4, 0.62], {
      turn: [Math.PI / 2, 0, 0],
    }),
    cylinder([0.011, 0.014, 0.085], [0.063, 0.073, 0], colors.white, {
      sides: 12,
      turn: [0, 0, 0.78],
    }),
    sphere(0.017, [-0.012, 0.172, 0.012], colors.white),
    dome(0.031, [-0.012, 0.122, 0.01], colors.white, [1, 0.9, 0.5]),
  ];
}
