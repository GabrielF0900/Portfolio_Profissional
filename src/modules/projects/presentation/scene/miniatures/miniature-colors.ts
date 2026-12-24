import type { Rgb } from "@/shared/three/merge-colored-geometries";

/** Cores das miniaturas. As que terminam em Light têm luz própria. */
export const miniatureColors = {
  white: [0.86, 0.9, 0.98],
  gray: [0.52, 0.58, 0.7],
  dark: [0.13, 0.18, 0.32],
  blue: [0.18, 0.42, 1],
  orange: [1, 0.58, 0.2],
  green: [0.25, 0.88, 0.52],
  red: [1, 0.28, 0.24],
  violet: [0.62, 0.45, 1],
  blueLight: [0.7, 1.9, 2.8],
  amberLight: [2.6, 1.6, 0.7],
  greenLight: [0.6, 2.4, 1.3],
  redLight: [2.8, 0.5, 0.4],
} as const satisfies Record<string, Rgb>;
