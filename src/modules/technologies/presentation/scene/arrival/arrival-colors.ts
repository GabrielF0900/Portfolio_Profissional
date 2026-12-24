import type { Rgb } from "@/shared/three/merge-colored-geometries";

/** Cores do prédio e do terreno. Acima de 1, a peça tem luz própria. */
export const arrivalColors = {
  wall: [0.4, 0.46, 0.6],
  darkWall: [0.12, 0.145, 0.22],
  metal: [0.3, 0.35, 0.46],
  machine: [0.46, 0.51, 0.62],
  blueLight: [1.3, 2.1, 3.5],
  amberLight: [3.4, 1.75, 0.5],
  greenLight: [1.1, 3, 1.7],
  lampLight: [3.4, 2.5, 1.5],
} as const satisfies Record<string, Rgb>;
