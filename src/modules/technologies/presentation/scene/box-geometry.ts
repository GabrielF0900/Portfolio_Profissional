import { BoxGeometry } from "three";

/** Caixa com o centro no ponto indicado. */
export function createBox(
  width: number,
  height: number,
  depth: number,
  x: number,
  y: number,
  z: number,
): BoxGeometry {
  return new BoxGeometry(width, height, depth).translate(x, y, z);
}
