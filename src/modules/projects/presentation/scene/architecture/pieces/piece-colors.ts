import type { Rgb } from "@/shared/three/merge-colored-geometries";
import { stationColors } from "@/shared/three/station/station-colors";

/** Cores das peças, próximas das que cada família de serviços usa. Acima de 1, têm luz própria. */
export const pieceColors = {
  orange: [1.3, 0.56, 0.06],
  pink: [0.95, 0.22, 0.52],
  purple: [0.52, 0.3, 0.95],
  green: [0.18, 0.82, 0.36],
  blue: [0.16, 0.4, 0.98],
  white: [0.86, 0.9, 0.97],
  red: [1.05, 0.25, 0.25],
  brick: [1, 0.36, 0.16],
  teal: [0.1, 0.7, 0.66],
  gitOrange: [1.15, 0.42, 0.18],
  darkBlue: [0.17, 0.22, 0.36],
  panelBlue: [0.24, 0.38, 0.78],
  warmLight: stationColors.windowLight,
  cyanLight: stationColors.cyanLight,
  greenLight: [0.5, 1.9, 0.95],
  whiteLight: [1.9, 1.75, 1.55],
  steel: stationColors.steel,
  darkSteel: stationColors.darkSteel,
} as const satisfies Record<string, Rgb>;
