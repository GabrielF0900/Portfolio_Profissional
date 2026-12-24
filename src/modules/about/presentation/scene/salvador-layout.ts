import { Vector3 } from "three";
import { toCompassDirection } from "./compass-direction";

/** Ponto do mar de onde a câmera olha em volta. */
export const VIEWPOINT = new Vector3(0, 2.5, 12);
export const LIGHTHOUSE_POSITION = new Vector3(9.5, 0, -17);
/** Rumo em que o dia amanhece, na última parada. */
export const DAWN_HEADING = -186;
export const PORTRAIT_HEADING = -27;

export const SUN_DIRECTION = toCompassDirection(DAWN_HEADING - 11.5, 2.1);
export const PORTRAIT_POSITION = placeAround(PORTRAIT_HEADING, 0, 10.6).setY(-0.22);

/** Posição em volta do ponto de observação. */
export function placeAround(heading: number, elevation: number, distance: number): Vector3 {
  return toCompassDirection(heading, elevation, distance).add(VIEWPOINT);
}
