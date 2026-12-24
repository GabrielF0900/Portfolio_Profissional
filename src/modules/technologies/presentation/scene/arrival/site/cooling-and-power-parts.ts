import { CylinderGeometry, SphereGeometry } from "three";
import type { ColoredPart, Rgb } from "@/shared/three/merge-colored-geometries";
import { createBox } from "../../box-geometry";
import { arrivalColors } from "../arrival-colors";
import type { Placement } from "../instanced-objects";
import { BUILDING } from "./building-parts";

const { darkWall, metal, machine, blueLight, greenLight } = arrivalColors;
const CHILLED_PIPE: Rgb = [0.16, 0.46, 0.86];
const WARM_PIPE: Rgb = [0.78, 0.36, 0.2];
const DISH: Rgb = [0.74, 0.79, 0.9];
const TRANSFORMER: Rgb = [0.34, 0.42, 0.5];
const GENERATOR: Rgb = [0.44, 0.48, 0.56];
const CONCRETE: Rgb = [0.4, 0.42, 0.46];
const INSULATOR: Rgb = [0.72, 0.42, 0.28];

const roof = BUILDING.height;
const chillerColumns = [-13, -4.4, 4.4, 13] as const;
const CHILLER_ROWS = 6;
const POWER_UNITS = 4;

type Box = Parameters<typeof createBox>;
const box = (color: Rgb, ...size: Box): ColoredPart => ({ geometry: createBox(...size), color });

function cylinder(
  color: Rgb,
  [topRadius, bottomRadius, height]: readonly [number, number, number],
  [x, y, z]: readonly [number, number, number],
  sides = 12,
): ColoredPart {
  const geometry = new CylinderGeometry(topRadius, bottomRadius, height, sides);
  return { geometry: geometry.translate(x, y, z), color };
}

/** Lugares em que há um ventilador girando: quatro por máquina de refrigeração e um por gerador. */
export function placeCoolingFans(): Placement[] {
  const fans = chillerColumns.flatMap((x) =>
    Array.from({ length: CHILLER_ROWS }, (_, row) => 6 - row * 8.6).flatMap((z) =>
      [-1.4, 1.4].flatMap((offsetX) =>
        [-1.6, 1.6].map((offsetZ) => ({ x: x + offsetX, y: roof + 2.62, z: z + offsetZ })),
      ),
    ),
  );
  const generators = Array.from({ length: POWER_UNITS }, (_, index) => ({
    x: 28,
    y: 3.42,
    z: 5.8 - index * 11,
    scale: [1.1, 1, 1.1] as const,
  }));
  return [...fans, ...generators];
}

/** Muretas, máquinas de refrigeração, dutos de água fria e quente e antenas parabólicas. */
export function createRooftopParts(): ColoredPart[] {
  const { halfWidth, backZ } = BUILDING;
  const parts: ColoredPart[] = [
    box(darkWall, halfWidth * 2, 0.9, 0.3, 0, roof + 0.45, backZ + 0.1),
    ...[-1, 1].map((side) => box(darkWall, 0.3, 0.9, 60, side * (halfWidth - 0.15), roof + 0.45, -16)),
  ];
  for (const x of chillerColumns) {
    for (let row = 0; row < CHILLER_ROWS; row++) {
      const z = 6 - row * 8.6;
      parts.push(
        box(machine, 5.6, 1.9, 6.4, x, roof + 1.35, z),
        box(metal, 5.7, 0.16, 6.5, x, roof + 2.34, z),
        box(darkWall, 5.62, 0.9, 0.05, x, roof + 1.3, z + 3.23),
        box(row % 3 ? greenLight : blueLight, 0.16, 0.12, 0.06, x + 2.4, roof + 1.95, z + 3.26),
      );
    }
  }
  placeCoolingFans()
    .filter(({ y = 0 }) => y > roof)
    .forEach(({ x, z }) => parts.push(cylinder(metal, [1.22, 1.3, 0.36], [x, roof + 2.5, z], 20)));
  for (const x of [-8.7, 0, 8.7]) {
    for (const [offset, color] of [[-0.35, WARM_PIPE], [0.35, CHILLED_PIPE]] as const) {
      const pipe = new CylinderGeometry(0.22, 0.22, 50, 10).rotateX(Math.PI / 2);
      parts.push({ geometry: pipe.translate(x + offset, roof + 0.75, -15), color });
    }
  }
  for (const [x, z] of [[-18.6, 10], [18.6, 8]] as const) {
    const dish = new SphereGeometry(1.7, 24, 10, 0, Math.PI * 2, 0, 1.05).rotateX(-2.2);
    parts.push(
      { geometry: dish.translate(x, roof + 2.6, z), color: DISH },
      cylinder(metal, [0.12, 0.2, 2.4], [x, roof + 1.1, z]),
    );
  }
  return parts;
}

function createTransformer(z: number): ColoredPart[] {
  const fins = Array.from({ length: 7 }, (_, fin) =>
    box(metal, 0.7, 2.1, 0.14, -30.5, 1.35, z - 1.5 + fin * 0.5),
  );
  const insulators = [-1, 0, 1].flatMap((position) => [
    cylinder(INSULATOR, [0.1, 0.2, 1.3], [-28 + position * 1.2, 3.4, z], 8),
    cylinder(metal, [0.05, 0.05, 0.3], [-28 + position * 1.2, 4.2, z], 6),
  ]);
  return [
    box(TRANSFORMER, 4.4, 2.8, 4.2, -28, 1.4, z),
    box(CONCRETE, 5.2, 0.3, 5, -28, 0.15, z),
    ...fins,
    ...insulators,
  ];
}

function createGenerator(z: number): ColoredPart[] {
  return [
    box(GENERATOR, 3.4, 3.2, 8.4, 28, 1.75, z - 0.6),
    box(CONCRETE, 3.8, 0.3, 9, 28, 0.15, z - 0.6),
    cylinder(metal, [0.24, 0.24, 2], [28, 4.2, z - 3.4], 10),
    box(darkWall, 0.06, 1.9, 5.6, 26.27, 1.9, z - 0.4),
    box(greenLight, 0.07, 0.1, 5.6, 26.25, 3.05, z - 0.4),
  ];
}

/** Transformadores de um lado do prédio e geradores do outro. */
export function createPowerParts(): ColoredPart[] {
  return Array.from({ length: POWER_UNITS }, (_, index) => 4 - index * 11).flatMap((z) => [
    ...createTransformer(z),
    ...createGenerator(z),
  ]);
}
