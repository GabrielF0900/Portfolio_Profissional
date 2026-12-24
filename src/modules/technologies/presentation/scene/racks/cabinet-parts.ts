import type { ColoredPart, Rgb } from "@/shared/three/merge-colored-geometries";
import { createBox } from "../box-geometry";
import { RACK } from "../datacenter-layout";

const CASE: Rgb = [0.13, 0.17, 0.28];
const RAIL: Rgb = [0.4, 0.5, 0.72];
const SHADOW: Rgb = [0.022, 0.03, 0.055];

const brighten = ([red, green, blue]: Rgb, amount: number): Rgb => [
  red * amount,
  green * amount,
  blue * amount,
];

/** Estrutura do rack em volta das gavetas, com uma linha de luz da cor da área. */
export function createCabinetParts(color: Rgb): ColoredPart[] {
  const { width, height, depth, base } = RACK;
  const top = base + height;
  const middle = base + height / 2;
  const parts: ColoredPart[] = [
    { geometry: createBox(width + 0.16, 0.1, depth, 0, base - 0.05, -depth / 2), color: CASE },
    { geometry: createBox(width + 0.16, 0.12, depth, 0, top + 0.06, -depth / 2), color: CASE },
    { geometry: createBox(width, height, 0.03, 0, middle, -depth + 0.02), color: SHADOW },
    { geometry: createBox(width, height, 0.02, 0, middle, -0.05), color: SHADOW },
    { geometry: createBox(width + 0.1, 0.03, 0.02, 0, top + 0.06, 0.012), color: brighten(color, 2.3) },
    { geometry: createBox(width + 0.1, 0.022, 0.02, 0, base - 0.05, 0.012), color: brighten(color, 1.9) },
  ];
  for (const side of [-1, 1]) {
    const x = side * (width / 2 + 0.04);
    parts.push(
      { geometry: createBox(0.08, height, depth, x, middle, -depth / 2), color: CASE },
      { geometry: createBox(0.018, height, 0.016, x + side * 0.005, middle, 0.012), color: RAIL },
    );
    /* grade de ventilação na lateral, vista enquanto o rack se vira */
    for (let row = 0; row < 14; row++) {
      parts.push({
        geometry: createBox(0.006, 0.05, depth * 0.72, x + side * 0.041, base + 0.18 + row * 0.13, -depth / 2),
        color: SHADOW,
      });
    }
  }
  return parts;
}
