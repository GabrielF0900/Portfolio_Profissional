import { BoxGeometry, CylinderGeometry, SphereGeometry, type BufferGeometry } from "three";
import { lerp } from "@/shared/math/interpolation";
import { createFacetedGeometry } from "@/shared/three/create-geometry";
import type { ColoredPart, Rgb } from "@/shared/three/merge-colored-geometries";
import { createLimbGeometry, createRodGeometry, type Point3 } from "../solid/rod-geometry";

const LENGTH_STEPS = 26;
const WOOD: Rgb = [0.36, 0.23, 0.13];
const ROPE: Rgb = [0.16, 0.13, 0.11];
const STRAW: Rgb = [0.88, 0.74, 0.44];
const TROUSERS: Rgb = [0.82, 0.76, 0.62];
export const SKIN: Rgb = [0.36, 0.21, 0.13];
export const SHIRT: Rgb = [0.86, 0.42, 0.2];

interface HullBand {
  from: number;
  to: number;
  steps: number;
  color: Rgb;
}

/** Tinta do casco, da borda à quilha: vermelho, creme, um filete e o azul do fundo. */
const hullBands: readonly HullBand[] = [
  { from: 0, to: 0.13, steps: 1, color: [0.8, 0.2, 0.11] },
  { from: 0.13, to: 0.27, steps: 1, color: [0.94, 0.88, 0.74] },
  { from: 0.27, to: 0.31, steps: 1, color: [0.95, 0.6, 0.16] },
  { from: 0.31, to: 1, steps: 6, color: [0.1, 0.32, 0.52] },
];

/** Lugar de quem pesca, na popa. */
export const FISHER_X = -1.22;

/** Corte do casco em um ponto do comprimento, da popa (0) à proa (1). */
function getSection(progress: number) {
  const isBowTip = progress > 0.97;
  return {
    x: lerp(-1.75, 1.85, progress),
    halfWidth:
      0.5 *
      Math.pow(Math.sin(Math.PI * Math.min(1, progress * 0.86 + 0.13)), 0.62) *
      (isBowTip ? 0.25 : 1),
    deck: 0.42 + 0.34 * Math.pow(Math.abs(progress - 0.42) * 1.7, 2.2),
    keel: -0.3 + 0.24 * Math.pow(Math.abs(progress - 0.45) * 1.75, 2.6),
  };
}

/** `depth` vai da borda (0) à quilha (1), e `side` diz de que lado do casco o ponto fica. */
function getHullPoint(progress: number, depth: number, side: -1 | 1): Point3 {
  const { x, halfWidth, deck, keel } = getSection(progress);
  const inward = Math.pow(depth, 1 / 0.75);
  const bowCurve = progress > 0.8 ? (progress - 0.8) * 0.7 * (1 - inward) : 0;
  return [
    x + bowCurve,
    lerp(deck, keel, depth),
    side * Math.sqrt(1 - inward * inward) * halfWidth,
  ];
}

/** Uma faixa de tinta do casco. Cada uma é uma peça, para a divisa entre as cores ficar nítida. */
function createHullBand({ from, to, steps }: HullBand): BufferGeometry {
  const positions: number[] = [];
  for (const side of [-1, 1] as const) {
    for (let i = 0; i < LENGTH_STEPS; i++) {
      for (let j = 0; j < steps; j++) {
        const upper = lerp(from, to, j / steps);
        const lower = lerp(from, to, (j + 1) / steps);
        const a = getHullPoint(i / LENGTH_STEPS, upper, side);
        const b = getHullPoint((i + 1) / LENGTH_STEPS, upper, side);
        const c = getHullPoint((i + 1) / LENGTH_STEPS, lower, side);
        const d = getHullPoint(i / LENGTH_STEPS, lower, side);
        if (side < 0) positions.push(...a, ...b, ...c, ...a, ...c, ...d);
        else positions.push(...a, ...c, ...b, ...a, ...d, ...c);
      }
    }
  }
  return createFacetedGeometry(positions);
}

function createDeck(): BufferGeometry {
  const positions: number[] = [];
  for (let i = 0; i < LENGTH_STEPS; i++) {
    const start = getSection(i / LENGTH_STEPS);
    const end = getSection((i + 1) / LENGTH_STEPS);
    const startWidth = start.halfWidth * 0.93;
    const endWidth = end.halfWidth * 0.93;
    const startHeight = start.deck - 0.07;
    const endHeight = end.deck - 0.07;
    positions.push(start.x, startHeight, -startWidth, start.x, startHeight, startWidth);
    positions.push(end.x, endHeight, endWidth, start.x, startHeight, -startWidth);
    positions.push(end.x, endHeight, endWidth, end.x, endHeight, -endWidth);
  }
  return createFacetedGeometry(positions);
}

function createRigging(): ColoredPart[] {
  const poles: ColoredPart[] = [
    { geometry: createRodGeometry([0.3, 0.2, 0], [0.18, 4, 0], 0.05, 0.028), color: WOOD },
    { geometry: createRodGeometry([0.24, 0.82, 0], [-1.95, 0.92, 0.3], 0.032, 0.022), color: WOOD },
    { geometry: createRodGeometry([0.2, 2.75, 0], [-1.3, 3.95, 0.18], 0.026, 0.016), color: WOOD },
    { geometry: createRodGeometry([1.6, 0.62, 0], [2.45, 0.86, 0], 0.032, 0.018), color: WOOD },
  ];
  const ropes: (readonly [Point3, Point3])[] = [
    [[0.18, 3.98, 0], [2.42, 0.86, 0]],
    [[0.18, 3.9, 0], [-1.7, 0.62, 0]],
    [[0.2, 3.5, 0], [-0.1, 0.45, 0.46]],
    [[0.2, 3.5, 0], [-0.1, 0.45, -0.46]],
    [[0.2, 3.5, 0], [0.5, 0.45, 0.44]],
    [[0.2, 3.5, 0], [0.5, 0.45, -0.44]],
    [[-1.95, 0.92, 0.3], [-1.45, 0.55, 0]],
  ];
  return [
    ...poles,
    ...ropes.map(([from, to]) => ({
      geometry: createRodGeometry(from, to, 0.006, 0.006),
      color: ROPE,
    })),
  ];
}

function createCabin(): ColoredPart[] {
  return [
    { geometry: new BoxGeometry(0.52, 0.24, 0.46).translate(-0.62, 0.52, 0), color: [0.84, 0.79, 0.68] },
    { geometry: new BoxGeometry(0.6, 0.04, 0.54).translate(-0.62, 0.66, 0), color: [0.6, 0.2, 0.13] },
  ];
}

/** Corpo de quem pesca. Os braços se movem com a vara, em outra peça. */
function createFisher(): ColoredPart[] {
  const x = FISHER_X;
  const head = new SphereGeometry(0.078, 14, 12).scale(0.95, 1.12, 0.92);
  const hatBrim = new CylinderGeometry(0.165, 0.175, 0.018, 20).rotateZ(0.1);
  const hatCrown = new CylinderGeometry(0.07, 0.092, 0.085, 16).rotateZ(0.1);
  return [
    { geometry: createLimbGeometry([x, 0.42, -0.07], [x + 0.01, 0.76, -0.05], 0.052), color: TROUSERS },
    { geometry: createLimbGeometry([x - 0.05, 0.42, 0.09], [x, 0.76, 0.05], 0.052), color: TROUSERS },
    { geometry: createLimbGeometry([x, 0.82, 0], [x - 0.03, 1.08, 0], 0.105), color: SHIRT },
    { geometry: createLimbGeometry([x - 0.03, 1.16, 0], [x - 0.035, 1.2, 0], 0.04), color: SKIN },
    { geometry: head.translate(x - 0.045, 1.285, 0), color: SKIN },
    { geometry: hatBrim.translate(x - 0.045, 1.335, 0), color: STRAW },
    { geometry: hatCrown.translate(x - 0.048, 1.375, 0), color: STRAW },
  ];
}

/** Tudo o que é fixo no saveiro: casco, convés, mastro, cabos, cabine e quem pesca. */
export function createHullParts(): ColoredPart[] {
  return [
    ...hullBands.map((band) => ({ geometry: createHullBand(band), color: band.color })),
    { geometry: createDeck(), color: [0.46, 0.31, 0.18] },
    ...createRigging(),
    ...createCabin(),
    ...createFisher(),
  ];
}
