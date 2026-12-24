import type { ColoredPart } from "@/shared/three/merge-colored-geometries";
import { lerp } from "@/shared/math/interpolation";
import { box, cylinder, drawPolygon, plate, ring, sphere, tube } from "@/shared/three/station/solid-shapes";
import { pieceColors as colors } from "./piece-colors";

const HALF_TURN = Math.PI;
const QUARTER_TURN = Math.PI / 2;
const BRANCH_HEIGHTS = [0.045, 0.125, 0.205];
const GLOBE_RADIUS = 0.082;
const GRID_RADIUS = 0.0868;
const gridLight = [1, 0.85, 1.9] as const;

/** Portal por onde os pedidos entram. */
export function createApiGatewayParts(): ColoredPart[] {
  return [
    box([0.035, 0.2, 0.06], [-0.085, 0.12, 0], colors.purple),
    box([0.035, 0.2, 0.06], [0.085, 0.12, 0], colors.purple),
    box([0.23, 0.035, 0.07], [0, 0.235, 0], colors.purple),
    box([0.135, 0.185, 0.008], [0, 0.115, 0], [0.45, 0.75, 1.9]),
    box([0.012, 0.012, 0.05], [-0.02, 0.15, 0.02], colors.warmLight),
    box([0.012, 0.012, 0.05], [0.02, 0.11, 0.02], colors.warmLight),
  ];
}

/** Um ponto que se divide em três caminhos. */
export function createLoadBalancerParts(): ColoredPart[] {
  return [
    cylinder([0.05, 0.05, 0.045], [-0.055, 0.125, 0], colors.purple, {
      sides: 6,
      turn: [QUARTER_TURN, 0, 0],
    }),
    sphere(0.022, [-0.055, 0.125, 0.03], colors.warmLight),
    ...BRANCH_HEIGHTS.flatMap((height) => [
      tube(
        [
          [-0.04, 0.125, 0],
          [0.02, lerp(0.125, height, 0.6), 0],
          [0.085, height, 0],
        ],
        0.008,
        [0.75, 0.62, 1.2],
        14,
      ),
      sphere(0.024, [0.095, height, 0], colors.purple),
    ]),
  ];
}

/** Globo com paralelos e meridianos, para a rede de borda. */
export function createEdgeNetworkParts(): ColoredPart[] {
  const parallels = [-0.045, 0, 0.045].map((height) =>
    ring([Math.sqrt(GRID_RADIUS ** 2 - height ** 2), 0.0035], [0, 0.13 + height, 0], gridLight, {
      turn: [QUARTER_TURN, 0, 0],
    }),
  );
  const meridians = [0, 1, 2].map((index) =>
    ring([GRID_RADIUS, 0.0035], [0, 0.13, 0], gridLight, {
      turn: [0, (index * HALF_TURN) / 3, 0],
    }),
  );
  return [sphere(GLOBE_RADIUS, [0, 0.13, 0], [0.22, 0.2, 0.62]), ...parallels, ...meridians];
}

export function createShieldParts(): ColoredPart[] {
  const outline = [
    [0, 0.225],
    [0.085, 0.195],
    [0.08, 0.105],
    [0.045, 0.05],
    [0, 0.022],
    [-0.045, 0.05],
    [-0.08, 0.105],
    [-0.085, 0.195],
  ] as const;
  const checkMark = [
    [-0.04, 0.125],
    [-0.026, 0.139],
    [-0.008, 0.119],
    [0.032, 0.165],
    [0.046, 0.152],
    [-0.008, 0.09],
  ] as const;
  return [
    plate(drawPolygon(outline), {
      depth: 0.035,
      bevel: 0.006,
      at: [0, 0, -0.0175],
      color: colors.red,
    }),
    plate(drawPolygon(checkMark), {
      depth: 0.012,
      bevel: 0.002,
      at: [0, 0, 0.022],
      color: colors.whiteLight,
    }),
  ];
}

/** Parede de tijolos com as fileiras desencontradas. */
export function createFirewallParts(): ColoredPart[] {
  const alignedRow = [-0.072, 0, 0.072].map((x) => ({ x, width: 0.066 }));
  const shiftedRow = [
    { x: -0.092, width: 0.03 },
    { x: -0.036, width: 0.066 },
    { x: 0.036, width: 0.066 },
    { x: 0.092, width: 0.03 },
  ];
  return [alignedRow, shiftedRow, alignedRow, shiftedRow].flatMap((row, rowIndex) =>
    row.map(({ x, width }, index) =>
      box(
        [width, 0.043, 0.055],
        [x, 0.04 + rowIndex * 0.049, 0],
        (index + rowIndex) % 2 === 0 ? colors.brick : colors.red,
      ),
    ),
  );
}
