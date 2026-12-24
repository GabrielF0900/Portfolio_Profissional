import type { Vector3 } from "three";

const RADIUS_X = 1.05;
const RADIUS_Y = 0.47;
const RADIUS_Z = 0.6;
const CENTER_Y = 0.06;

/** Coloca `target` na órbita dos certificados em volta do telescópio. */
export function placeOnCollectionOrbit(target: Vector3, angle: number): Vector3 {
  return target.set(
    Math.cos(angle) * RADIUS_X,
    CENTER_Y + Math.sin(angle) * RADIUS_Y,
    -Math.sin(angle) * RADIUS_Z,
  );
}
