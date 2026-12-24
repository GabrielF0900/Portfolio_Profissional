import { CylinderGeometry } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { clamp } from "@/shared/math/interpolation";
import type { ColoredPart, Rgb } from "@/shared/three/merge-colored-geometries";
import { createBox } from "../../box-geometry";
import { arrivalColors } from "../arrival-colors";
import type { Placement } from "../instanced-objects";

const { wall, metal, blueLight, lampLight } = arrivalColors;
const WINDOW_LIGHT: Rgb = [2.2, 1.65, 1];
const GATE: Rgb = [1.7, 0.4, 0.3];
const PLANTER: Rgb = [0.34, 0.37, 0.45];

/** Mais clara no alto, onde bate a luz dos postes. */
const getHedgeColor = (_x: number, y: number): Rgb => {
  const light = clamp((y - 0.4) / 0.5);
  return [0.07 + 0.12 * light, 0.24 + 0.3 * light, 0.11 + 0.08 * light];
};

type Box = Parameters<typeof createBox>;
const box = (color: Rgb, ...size: Box): ColoredPart => ({ geometry: createBox(...size), color });
const post = (color: Rgb, radius: number, height: number, x: number, y: number, z: number) => ({
  geometry: new CylinderGeometry(radius * 0.8, radius, height, 10).translate(x, y, z),
  color,
});

function createWalkwaySide(side: 1 | -1): ColoredPart[] {
  const lampPosts = [25.5, 36.5, 47.5, 58.5].flatMap((z) => [
    post(metal, 0.11, 5.6, side * 11.5, 2.8, z),
    box(metal, 1.9, 0.1, 0.34, side * 10.7, 5.6, z),
    box(lampLight, 1.3, 0.05, 0.24, side * 10.5, 5.53, z),
  ]);
  const bollards = Array.from({ length: 6 }, (_, index) => 20 + index * 5.2).flatMap((z) => [
    post(metal, 0.08, 0.75, side * 4.3, 0.37, z),
    post(blueLight, 0.1, 0.09, side * 4.3, 0.78, z),
  ]);
  const planters = Array.from({ length: 4 }, (_, index) => 22 + index * 8.4).flatMap((z) => [
    box(PLANTER, 2.6, 0.45, 1, side * 7.2, 0.22, z),
    {
      geometry: new RoundedBoxGeometry(2.4, 0.6, 0.84, 4, 0.22).translate(side * 7.2, 0.58, z),
      color: getHedgeColor,
    },
    box(blueLight, 2.62, 0.03, 0.02, side * 7.2, 0.1, z + 0.51),
  ]);
  return [...lampPosts, ...bollards, ...planters];
}

/** Postes, balizas, canteiros e a guarita com a cancela. */
export function createGroundsParts(): ColoredPart[] {
  return [
    ...createWalkwaySide(-1),
    ...createWalkwaySide(1),
    box(wall, 4, 2.7, 3, -13.5, 1.4, 61),
    box(metal, 4.6, 0.22, 3.6, -13.5, 2.85, 61),
    box(WINDOW_LIGHT, 3.2, 1.1, 0.06, -13.5, 1.75, 62.52),
    box(WINDOW_LIGHT, 0.06, 1.1, 2.2, -11.48, 1.75, 61),
    box(GATE, 9, 0.12, 0.12, -6.6, 1.05, 64),
  ];
}

/** Um trecho de grade, com 4 metros. */
export function createFenceParts(): ColoredPart[] {
  return [
    box(metal, 0.1, 2.5, 0.1, -2, 1.25, 0),
    box(metal, 4, 0.07, 0.05, 0, 2.35, 0),
    box(metal, 4, 0.07, 0.05, 0, 0.35, 0),
    ...[-1.5, -1, -0.5, 0, 0.5, 1, 1.5].map((x) => box(metal, 0.035, 2, 0.035, x, 1.35, 0)),
  ];
}

/** A grade cerca o terreno e se abre na frente, para a entrada. */
export function placeFence(): Placement[] {
  const placements: Placement[] = [];
  for (let x = -58; x <= 58; x += 4) {
    if (Math.abs(x) > 10) placements.push({ x, z: 65.5 });
    placements.push({ x, z: -61 });
  }
  for (let z = -57; z <= 62; z += 4) {
    placements.push({ x: -59, z, turn: Math.PI / 2 }, { x: 59, z, turn: Math.PI / 2 });
  }
  return placements;
}
