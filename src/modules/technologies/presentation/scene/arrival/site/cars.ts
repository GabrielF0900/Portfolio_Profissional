import { CylinderGeometry, type BufferGeometry } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { RandomSource } from "@/shared/math/seeded-random";
import type { ColoredPart, Rgb } from "@/shared/three/merge-colored-geometries";
import { createBox } from "../../box-geometry";
import type { Placement } from "../instanced-objects";

const PAINT: Rgb = [0.56, 0.62, 0.76];
const HOOD: Rgb = [0.64, 0.7, 0.84];
const GLASS: Rgb = [0.05, 0.08, 0.15];
const TIRE: Rgb = [0.04, 0.04, 0.05];
const HEADLIGHT: Rgb = [4.2, 3.8, 3];
const TAILLIGHT: Rgb = [3.6, 0.4, 0.3];

/** Caixa de cantos redondos, mais estreita em cima, como a carroceria de um carro. */
function createTaperedBox(
  [width, height, depth]: readonly [number, number, number],
  [y, z]: readonly [number, number],
  [taperX, taperZ]: readonly [number, number],
): BufferGeometry {
  const body = new RoundedBoxGeometry(width, height, depth, 3, height * 0.42);
  const { position } = body.attributes;
  for (let i = 0; i < position.count; i++) {
    if (position.getY(i) <= 0) continue;
    position.setXYZ(i, position.getX(i) * taperX, position.getY(i), position.getZ(i) * taperZ);
  }
  return body.translate(0, y, z);
}

export function createCarParts(): ColoredPart[] {
  const wheels = [-1, 1].flatMap((side) =>
    [-1.3, 1.3].map((z) => ({
      geometry: new CylinderGeometry(0.32, 0.32, 0.22, 14)
        .rotateZ(Math.PI / 2)
        .translate(side * 0.82, 0.32, z),
      color: TIRE,
    })),
  );
  const lights = [-1, 1].flatMap((side) => [
    { geometry: createBox(0.36, 0.13, 0.04, side * 0.58, 0.72, 2.06), color: HEADLIGHT },
    { geometry: createBox(0.36, 0.11, 0.04, side * 0.58, 0.76, -2.06), color: TAILLIGHT },
  ]);
  return [
    { geometry: createTaperedBox([1.78, 0.42, 4.2], [0.52, 0], [1, 1]), color: PAINT },
    { geometry: createTaperedBox([1.72, 0.3, 4.08], [0.78, 0], [0.92, 0.95]), color: HOOD },
    { geometry: createTaperedBox([1.58, 0.62, 2.6], [1.12, -0.25], [0.8, 0.62]), color: GLASS },
    { geometry: createTaperedBox([1.24, 0.07, 1.5], [1.42, -0.25], [0.96, 0.96]), color: PAINT },
    ...wheels,
    ...lights,
  ];
}

/** Vagas ocupadas dos dois lados da entrada. */
export function placeParkedCars(random: RandomSource): Placement[] {
  const placements: Placement[] = [];
  for (const side of [-1, 1]) {
    for (const z of [27, 41]) {
      for (let space = 0; space < 8; space++) {
        if (random() > 0.62) continue;
        placements.push({
          x: side * (11.2 + 2.8 * (space + 0.5)),
          z,
          turn: z < 30 ? 0 : Math.PI,
        });
      }
    }
  }
  return placements;
}

/** Carros que cruzam a frente do terreno. A semente define o sentido e o ponto de partida. */
export const drivingCars: readonly Placement[] = [0.1, 0.62, 0.42, 0.93, 0.28].map((seed) => ({
  x: 0,
  z: seed > 0.5 ? 51 : 55,
  turn: seed > 0.5 ? -Math.PI / 2 : Math.PI / 2,
  seed,
}));
