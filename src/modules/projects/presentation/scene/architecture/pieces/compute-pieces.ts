import type { ColoredPart } from "@/shared/three/merge-colored-geometries";
import { box, cylinder, drawPolygon, plate, ring, sphere } from "@/shared/three/station/solid-shapes";
import { pieceColors as colors } from "./piece-colors";

const LAMBDA_OUTLINE = [
  [-0.052, 0],
  [-0.03, 0],
  [0.004, 0.075],
  [0.034, 0],
  [0.066, 0],
  [0.066, 0.022],
  [0.048, 0.022],
  [0, 0.142],
  [-0.04, 0.142],
  [-0.04, 0.12],
  [-0.016, 0.12],
  [-0.007, 0.098],
] as const;
const RACK_SHELVES = [0, 1, 2, 3];
const HELM_SPOKES = [0, 1, 2, 3, 4, 5, 6];

/** Placa laranja com a letra lambda em relevo. */
function createLambdaPlate(scale: number, x = 0, z = 0): ColoredPart[] {
  const letterDepth = 0.022 * scale;
  return [
    box(
      [0.19 * scale, 0.19 * scale, 0.06 * scale],
      [x, 0.125 * scale, z - 0.012 * scale],
      colors.orange,
    ),
    plate(
      drawPolygon(LAMBDA_OUTLINE.map(([left, up]) => [left * scale, up * scale] as const)),
      {
        depth: letterDepth,
        bevel: 0.004,
        at: [x - 0.006 * scale, 0.053 * scale, z + 0.028 * scale - letterDepth / 2],
        color: colors.whiteLight,
      },
    ),
  ];
}

export const createFunctionParts = () => createLambdaPlate(1.05);

export const createFunctionGroupParts = () => [
  ...createLambdaPlate(0.74, -0.15, -0.03),
  ...createLambdaPlate(0.74, 0, 0.03),
  ...createLambdaPlate(0.74, 0.15, -0.03),
];

export function createServerParts(): ColoredPart[] {
  return [
    box([0.15, 0.22, 0.12], [0, 0.13, 0], colors.darkBlue),
    ...RACK_SHELVES.flatMap((shelf) => {
      const y = 0.055 + shelf * 0.05;
      const lamp = shelf % 2 === 0 ? colors.greenLight : colors.warmLight;
      return [
        box([0.13, 0.037, 0.008], [0, y, 0.061], colors.panelBlue),
        box([0.012, 0.012, 0.006], [0.045, y, 0.067], lamp),
        box([0.055, 0.006, 0.006], [-0.022, y, 0.067], colors.cyanLight),
      ];
    }),
  ];
}

/** Pod do Kubernetes: um cubo com colunas brancas nos cantos. */
export function createPodParts(): ColoredPart[] {
  const corners = [-1, 1].flatMap((x) => [-1, 1].map((z) => [x, z] as const));
  return [
    box([0.155, 0.155, 0.155], [0, 0.105, 0], [0.2, 0.45, 0.98]),
    box([0.09, 0.09, 0.01], [0, 0.105, 0.08], [0.9, 1.5, 2.1]),
    ...corners.map(([x, z]) =>
      box([0.012, 0.175, 0.012], [x * 0.08, 0.105, z * 0.08], colors.white),
    ),
  ];
}

/** Leme do Kubernetes, que mantém as cópias no ar. */
export function createOrchestratorParts(): ColoredPart[] {
  return [
    ring([0.088, 0.013], [0, 0.13, 0], colors.blue),
    sphere(0.026, [0, 0.13, 0], colors.white),
    ...HELM_SPOKES.flatMap((spoke) => {
      const angle = (spoke / HELM_SPOKES.length) * 2 * Math.PI + Math.PI / 2;
      const at = (radius: number) =>
        [Math.cos(angle) * radius, 0.13 + Math.sin(angle) * radius, 0] as const;
      return [
        cylinder([0.0065, 0.0065, 0.125], at(0.062), colors.white, {
          sides: 8,
          turn: [0, 0, angle - Math.PI / 2],
        }),
        sphere(0.013, at(0.125), colors.white),
      ];
    }),
  ];
}
