import type { Rgb } from "../merge-colored-geometries";

/** Cores das peças de metal. Acima de 1, a peça tem luz própria. */
export const stationColors = {
  steel: [0.62, 0.67, 0.76],
  mediumSteel: [0.44, 0.49, 0.6],
  darkSteel: [0.16, 0.2, 0.3],
  blue: [0.1, 0.2, 0.52],
  windowLight: [2.1, 1.7, 1.15],
  cyanLight: [0.5, 1.6, 2.2],
} as const satisfies Record<string, Rgb>;
