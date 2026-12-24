import { ConeGeometry, CylinderGeometry } from "three";
import type { ColoredPart, Rgb } from "@/shared/three/merge-colored-geometries";
import { createBox } from "../../box-geometry";
import { arrivalColors } from "../arrival-colors";

/** Verde acima de 4 marca, no shader, a luz que muda de cor quando o acesso é liberado. */
const ACCESS_LIGHT: Rgb = [5, 5, 5];
const FRAME: Rgb = [0.18, 0.24, 0.38];
const TURNSTILE: Rgb = [0.34, 0.41, 0.56];
const DESK: Rgb = [0.28, 0.35, 0.5];
const DESK_TOP: Rgb = [0.7, 0.77, 0.9];
const POT: Rgb = [0.46, 0.52, 0.64];
const LEAF: Rgb = [0.14, 0.52, 0.24];
const { blueLight } = arrivalColors;

type Box = Parameters<typeof createBox>;
const box = (color: Rgb, ...size: Box): ColoredPart => ({ geometry: createBox(...size), color });

function createPlant(side: number): ColoredPart[] {
  const x = side * 2.65;
  const z = 12.6;
  const leaves = Array.from({ length: 11 }, (_, index) => ({
    geometry: new ConeGeometry(0.075, 1, 6)
      .translate(0, 0.5, 0)
      .rotateX(0.25 + (0.35 * (index % 3)) / 2)
      .rotateY(index * 0.62)
      .translate(x, 0.58, z),
    color: LEAF,
  }));
  return [
    { geometry: new CylinderGeometry(0.26, 0.2, 0.6, 16).translate(x, 0.3, z), color: POT },
    ...leaves,
  ];
}

/** Um lado da recepção: parede da porta, catraca com luz de acesso e planta. */
function createReceptionSide(side: 1 | -1): ColoredPart[] {
  return [
    box(FRAME, 2, 3.1, 0.24, side * 2.12, 1.55, 8.6),
    box(ACCESS_LIGHT, 0.07, 2.75, 0.3, side * 1.1, 1.38, 8.62),
    box(blueLight, 0.05, 3.1, 0.05, side * 3.05, 1.55, 13.4),
    box(TURNSTILE, 0.26, 1, 1.5, side * 1.25, 0.5, 10.9),
    box(ACCESS_LIGHT, 0.28, 0.05, 1.52, side * 1.25, 1.02, 10.9),
    box(blueLight, 0.02, 0.34, 0.24, side * 1.115, 0.78, 11.4),
    ...createPlant(side),
  ];
}

export function createReceptionParts(): ColoredPart[] {
  return [
    ...createReceptionSide(-1),
    ...createReceptionSide(1),
    box(FRAME, 2.24, 0.35, 0.24, 0, 2.93, 8.6),
    box(ACCESS_LIGHT, 2.24, 0.06, 0.3, 0, 2.74, 8.62),
    box(blueLight, 3.9, 0.06, 0.3, 0, 3.02, 13.7),
    box(DESK, 1.9, 1.05, 0.9, 2.35, 0.52, 10),
    box(DESK_TOP, 1.96, 0.05, 0.96, 2.35, 1.07, 10),
    box(blueLight, 0.03, 0.7, 1, 1.39, 0.6, 10),
  ];
}
