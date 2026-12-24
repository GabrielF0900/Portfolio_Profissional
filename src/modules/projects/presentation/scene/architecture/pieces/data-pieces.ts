import type { ColoredPart } from "@/shared/three/merge-colored-geometries";
import { box, cylinder, drawPolygon, plate, ring, sphere, tube } from "@/shared/three/station/solid-shapes";
import { pieceColors as colors } from "./piece-colors";

const QUARTER_TURN = Math.PI / 2;
const GEAR_TEETH = 9;
const EVENT_DIRECTIONS = [0, 1, 2, 3, 4, 5];

export function createBucketParts(): ColoredPart[] {
  return [
    cylinder([0.105, 0.072, 0.17], [0, 0.105, 0], colors.green),
    ring([0.106, 0.011], [0, 0.19, 0], [0.45, 0.95, 0.55], { turn: [QUARTER_TURN, 0, 0] }),
    cylinder([0.094, 0.094, 0.006], [0, 0.182, 0], [0.7, 1.5, 0.8]),
    ring([0.088, 0.006], [0, 0.19, 0], colors.white, { arc: Math.PI }),
    box([0.05, 0.05, 0.05], [0.02, 0.205, 0.01], colors.warmLight),
  ];
}

/** Trilho aberto. As mensagens que passam por ele são desenhadas à parte. */
export function createQueueParts(): ColoredPart[] {
  const lyingDown = [0, 0, QUARTER_TURN] as const;
  const rails = [
    [0.05, 0.045],
    [0.05, -0.045],
    [0.155, 0],
  ] as const;
  return [
    ...[-0.17, 0.17].map((x) =>
      cylinder([0.062, 0.062, 0.012], [x, 0.1, 0], colors.pink, { sides: 24, turn: lyingDown }),
    ),
    ...rails.map(([y, z]) =>
      cylinder([0.006, 0.006, 0.34], [0, y, z], [1, 0.5, 0.75], { sides: 8, turn: lyingDown }),
    ),
  ];
}

/** Um centro que distribui eventos em seis direções. */
export function createEventBusParts(): ColoredPart[] {
  return [
    sphere(0.052, [0, 0.125, 0], [1.6, 0.7, 1.1]),
    ...EVENT_DIRECTIONS.flatMap((direction) => {
      const angle = (direction * Math.PI) / 3;
      const at = (radius: number) =>
        [Math.cos(angle) * radius, 0.125 + Math.sin(angle) * radius, 0] as const;
      return [
        cylinder([0.007, 0.007, 0.075], at(0.075), colors.pink, {
          sides: 8,
          turn: [0, 0, angle - QUARTER_TURN],
        }),
        sphere(0.023, at(0.118), colors.pink),
      ];
    }),
  ];
}

export function createDatabaseParts(): ColoredPart[] {
  return [0, 1, 2].flatMap((disk) => [
    cylinder([0.095, 0.095, 0.05], [0, 0.038 + disk * 0.063, 0], colors.blue, { sides: 32 }),
    ring([0.095, 0.005], [0, 0.064 + disk * 0.063, 0], [0.6, 1.1, 1.9], {
      turn: [QUARTER_TURN, 0, 0],
    }),
  ]);
}

/** Ramo que sai do tronco, como no símbolo do Git. */
export function createGitRepositoryParts(): ColoredPart[] {
  const branchColor = [1, 0.45, 0.22] as const;
  const commits = [
    [-0.045, 0.035],
    [-0.045, 0.225],
    [0.062, 0.175],
  ] as const;
  return [
    tube([[-0.045, 0.03, 0], [-0.045, 0.13, 0], [-0.045, 0.23, 0]], 0.009, branchColor, 8),
    tube([[-0.045, 0.07, 0], [0.02, 0.105, 0], [0.058, 0.165, 0]], 0.009, branchColor, 14),
    ...commits.map(([x, y]) => sphere(0.03, [x, y, 0], colors.gitOrange)),
  ];
}

/** Engrenagem de configuração. */
export function createGearParts(): ColoredPart[] {
  const toothProfile = [
    [-0.34, 0.078],
    [-0.2, 0.105],
    [0.2, 0.105],
    [0.34, 0.078],
  ] as const;
  const outline = Array.from({ length: GEAR_TEETH }).flatMap((_, tooth) =>
    toothProfile.map(([shift, radius]) => {
      const angle = ((tooth + shift * 0.5) / GEAR_TEETH) * 2 * Math.PI;
      return [Math.cos(angle) * radius, Math.sin(angle) * radius] as const;
    }),
  );
  return [
    plate(drawPolygon(outline), {
      depth: 0.045,
      bevel: 0.005,
      at: [0, 0.13, -0.0225],
      color: colors.green,
    }),
    cylinder([0.036, 0.036, 0.066], [0, 0.13, 0], [0.85, 1.5, 0.95], {
      sides: 24,
      turn: [QUARTER_TURN, 0, 0],
    }),
  ];
}

/** Lista dos serviços que estão no ar. */
export function createRegistryParts(): ColoredPart[] {
  return [
    box([0.17, 0.21, 0.022], [0, 0.13, 0], [0.13, 0.36, 0.24]),
    ...[0, 1, 2, 3].flatMap((line) => {
      const y = 0.2 - line * 0.046;
      return [
        sphere(0.0115, [-0.055, y, 0.016], colors.greenLight),
        box([0.085, 0.012, 0.006], [0.018, y, 0.014], colors.white),
      ];
    }),
  ];
}

/** Três faixas em ondas, para o vídeo que chega sem parar. */
export function createVideoStreamParts(): ColoredPart[] {
  return [-1, 0, 1].map((line) => {
    const lift = line * 0.052;
    return tube(
      [
        [-0.1, 0.13 + lift, 0],
        [-0.03, 0.155 + lift, 0.02],
        [0.03, 0.105 + lift, -0.02],
        [0.1, 0.13 + lift, 0],
      ],
      0.014,
      line === 0 ? [0.8, 0.6, 1.6] : colors.purple,
      26,
    );
  });
}
