import type { Rgb } from "@/shared/three/merge-colored-geometries";

/** Cores das peças dos satélites. Acima de 1, a peça tem luz própria. */
export const satelliteColors = {
  gold: [1, 0.66, 0.26],
  white: [0.84, 0.88, 0.95],
  orange: [1, 0.6, 0.24],
  amberLight: [2.2, 1.2, 0.5],
  redLight: [2.2, 0.7, 0.4],
} as const satisfies Record<string, Rgb>;

export function brighten([red, green, blue]: Rgb, factor: number): Rgb {
  return [red * factor, green * factor, blue * factor];
}
