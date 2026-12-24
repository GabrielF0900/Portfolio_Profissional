import type { Shape } from "three";
import type { ColoredPart, Rgb } from "@/shared/three/merge-colored-geometries";
import {
  cylinder,
  ring,
  roundedBox,
  sphere,
  tube,
  type Point3,
} from "@/shared/three/station/solid-shapes";
import { miniatureColors as colors } from "./miniature-colors";

const QUARTER_TURN = Math.PI / 2;

/** Sinal de certo, com `size` como medida geral. */
export function createCheckMark(size: number, [x, y, z]: Point3, color: Rgb): ColoredPart[] {
  const corner: Point3 = [x - 0.12 * size, y - 0.36 * size, z];
  return [
    tube([[x - 0.5 * size, y, z], corner], 0.09 * size, color, 2),
    tube([corner, [x + 0.56 * size, y + 0.42 * size, z]], 0.09 * size, color, 2),
  ];
}

export function createServer(
  [x, y, z]: Point3,
  [width, height, depth]: Point3 = [0.42, 0.5, 0.36],
): ColoredPart[] {
  const front = z + depth / 2;
  return [
    roundedBox([width, height, depth], [x, y, z], colors.gray),
    ...[0.29, 0.01, -0.27].flatMap((level) => {
      const shelfY = y + height * level;
      return [
        roundedBox([width * 0.86, height * 0.2, 0.02], [x, shelfY, front], colors.dark),
        roundedBox([0.035, 0.035, 0.02], [x + width * 0.32, shelfY, front + 0.012], colors.greenLight, {
          rounding: 0.008,
        }),
        roundedBox(
          [width * 0.38, 0.018, 0.02],
          [x - width * 0.16, shelfY, front + 0.012],
          colors.blueLight,
          { rounding: 0.006 },
        ),
      ];
    }),
  ];
}

export function createDatabase([x, y, z]: Point3, radius: number, height: number): ColoredPart[] {
  return [-0.33, 0, 0.33].flatMap((level) => {
    const diskY = y + height * level;
    return [
      cylinder([radius, radius, height * 0.29], [x, diskY, z], colors.blue, { sides: 36 }),
      cylinder(
        [radius * 1.01, radius * 1.01, 0.018],
        [x, diskY + height * 0.11, z],
        colors.blueLight,
        { sides: 36 },
      ),
    ];
  });
}

export function createCloud([x, y, z]: Point3, size: number): ColoredPart[] {
  const puffs = [
    [0, 0.08, 0.26],
    [-0.26, -0.02, 0.2],
    [0.25, 0, 0.21],
    [0.44, -0.06, 0.15],
    [-0.43, -0.07, 0.14],
  ] as const;
  return [
    ...puffs.map(([right, up, radius]) =>
      sphere(radius * size, [x + right * size, y + up * size, z], colors.white),
    ),
    roundedBox([0.86 * size, 0.19 * size, 0.3 * size], [x, y - 0.12 * size, z], colors.white, {
      rounding: 0.09 * size,
    }),
  ];
}

/** Caixa de encomenda, com a fita e a etiqueta. */
export function createPackage(size: number, color: Rgb = colors.orange): ColoredPart[] {
  return [
    roundedBox([size, size * 0.8, size], [0, 0, 0], color, { rounding: 0.02 }),
    roundedBox([size * 0.2, size * 0.82, size * 1.02], [0, 0, 0], colors.white, { rounding: 0.008 }),
    roundedBox(
      [size * 0.34, 0.02, size * 0.2],
      [size * 0.12, size * 0.41, size * 0.2],
      colors.white,
      { rounding: 0.006 },
    ),
  ];
}

export function createPadlockBody(): ColoredPart[] {
  return [
    roundedBox([0.62, 0.5, 0.24], [0, 0, 0], colors.orange, { rounding: 0.07 }),
    cylinder([0.07, 0.07, 0.03], [0, 0.04, 0.125], colors.dark, {
      sides: 20,
      turn: [QUARTER_TURN, 0, 0],
    }),
    roundedBox([0.05, 0.16, 0.03], [0, -0.06, 0.125], colors.dark, { rounding: 0.01 }),
  ];
}

/** Arco do cadeado, separado do corpo para poder abrir. */
export function createPadlockShackle(): ColoredPart[] {
  return [
    ring([0.19, 0.045], [0, 0.12, 0], colors.white, { arc: Math.PI }),
    ...[0.19, -0.19].map((x) =>
      cylinder([0.045, 0.045, 0.16], [x, 0.04, 0], colors.white, { sides: 14 }),
    ),
  ];
}

export function drawShieldOutline(shape: Shape): void {
  shape.moveTo(0, 0.5);
  shape.bezierCurveTo(0.14, 0.42, 0.3, 0.38, 0.42, 0.38);
  shape.bezierCurveTo(0.44, -0.06, 0.24, -0.36, 0, -0.52);
  shape.bezierCurveTo(-0.24, -0.36, -0.44, -0.06, -0.42, 0.38);
  shape.bezierCurveTo(-0.3, 0.38, -0.14, 0.42, 0, 0.5);
}

export function drawHeartOutline(shape: Shape): void {
  shape.moveTo(0, -0.34);
  shape.bezierCurveTo(-0.5, -0.02, -0.4, 0.36, -0.18, 0.36);
  shape.bezierCurveTo(-0.07, 0.36, 0, 0.28, 0, 0.2);
  shape.bezierCurveTo(0, 0.28, 0.07, 0.36, 0.18, 0.36);
  shape.bezierCurveTo(0.4, 0.36, 0.5, -0.02, 0, -0.34);
}
