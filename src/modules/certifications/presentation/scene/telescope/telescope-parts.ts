import { BoxGeometry, CylinderGeometry, type BufferGeometry } from "three";
import type { ColoredPart, Rgb } from "@/shared/three/merge-colored-geometries";
import { createTubeThrough, placed, rotated } from "@/shared/three/station/part-geometry";

const BLACK: Rgb = [0.035, 0.045, 0.075];
const GRAY: Rgb = [0.3, 0.33, 0.4];
const GOLD: Rgb = [0.95, 0.62, 0.24];
const LENS: Rgb = [0.01, 0.01, 0.02];
const SOLAR_PANEL: Rgb = [0.08, 0.16, 0.46];
const ANTENNA: Rgb = [0.8, 0.84, 0.9];

const SECONDARY_MIRROR_Z = 0.33;
const STRUT_ANGLES = [90, 232, 308];

/** Disco ou cone virado para onde o telescópio olha. */
function createFrontFacing(top: number, bottom: number, depth: number, segments: number) {
  return rotated(new CylinderGeometry(top, bottom, depth, segments), Math.PI / 2);
}

/** Moldura traseira, cone central, tripé e espelho secundário. */
export function createMirrorSupportParts(): ColoredPart[] {
  const struts = STRUT_ANGLES.map((degrees): ColoredPart => {
    const cos = Math.cos((degrees * Math.PI) / 180);
    const sin = Math.sin((degrees * Math.PI) / 180);
    const path = [
      [cos * 0.225, sin * 0.225, 0.02],
      [cos * 0.125, sin * 0.125, 0.18],
      [cos * 0.026, sin * 0.026, SECONDARY_MIRROR_Z],
    ] as const;
    return { geometry: createTubeThrough(path, 0.0042, 20), color: GRAY };
  });
  const tower = new CylinderGeometry(0.02, 0.03, 0.1, 12);

  return [
    { geometry: placed(createFrontFacing(0.205, 0.15, 0.035, 6), 0, 0, -0.036), color: BLACK },
    { geometry: placed(new BoxGeometry(0.19, 0.21, 0.09), 0, -0.01, -0.095), color: GRAY },
    { geometry: placed(new BoxGeometry(0.12, 0.14, 0.03), 0, -0.01, -0.15), color: BLACK },
    { geometry: placed(createFrontFacing(0.016, 0.038, 0.095, 20), 0, 0, 0.04), color: BLACK },
    { geometry: placed(createFrontFacing(0.012, 0.012, 0.004, 20), 0, 0, 0.089), color: LENS },
    ...struts,
    {
      geometry: placed(createFrontFacing(0.03, 0.026, 0.018, 24), 0, 0, SECONDARY_MIRROR_Z + 0.006),
      color: BLACK,
    },
    {
      geometry: placed(createFrontFacing(0.027, 0.027, 0.003, 24), 0, 0, SECONDARY_MIRROR_Z - 0.005),
      color: GOLD,
    },
    { geometry: placed(tower, 0, -0.262, -0.075), color: GRAY },
  ];
}

const SHIELD_OFFSET_Y = -0.012;
const mooringPoints = [
  [0.37, 0.06],
  [0.37, -0.06],
  [-0.37, 0.06],
  [-0.37, -0.06],
  [0, 0.615],
  [0, -0.615],
] as const;

/** Hastes do escudo, módulo de serviço, painel solar e antena, do lado do Sol. */
export function createServiceModuleParts(): ColoredPart[] {
  const parts: { geometry: BufferGeometry; color: Rgb }[] = [
    {
      geometry: rotated(new CylinderGeometry(0.0055, 0.0055, 1.2, 8), Math.PI / 2),
      color: GRAY,
    },
    {
      geometry: placed(
        rotated(new CylinderGeometry(0.0045, 0.0045, 0.74, 8), 0, 0, Math.PI / 2),
        0,
        -0.03,
        0,
      ),
      color: GRAY,
    },
    { geometry: placed(new BoxGeometry(0.15, 0.075, 0.15), 0, -0.118, 0), color: GOLD },
    {
      geometry: placed(rotated(new BoxGeometry(0.16, 0.006, 0.3), 0.35), 0, -0.15, -0.21),
      color: SOLAR_PANEL,
    },
    {
      geometry: placed(
        rotated(new CylinderGeometry(0.035, 0.012, 0.02, 18), 0.2),
        0.05,
        -0.175,
        0.05,
      ),
      color: ANTENNA,
    },
    ...mooringPoints.map(([x, z]) => ({
      geometry: placed(new BoxGeometry(0.004, 0.1, 0.004), x, -0.022, z),
      color: GRAY,
    })),
  ];
  parts.forEach(({ geometry }) => geometry.translate(0, SHIELD_OFFSET_Y, 0));
  return parts;
}
