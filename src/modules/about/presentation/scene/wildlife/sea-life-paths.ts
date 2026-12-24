import { Vector2, type Vector3 } from "three";
import { toCompassDirection } from "../compass-direction";
import { DAWN_HEADING } from "../salvador-layout";
import { salvadorCameraPoses, type SalvadorCameraPose } from "../salvador-camera-poses-data";
import type { SwimPath } from "./DolphinPod";

function toHeading(compassHeading: number): Vector2 {
  const { x, z } = toCompassDirection(compassHeading);
  return new Vector2(x, z);
}

function placeOnSea({ x, z }: SalvadorCameraPose, heading: number, distance: number): Vector3 {
  const position = toCompassDirection(heading, 0, distance);
  return position.set(position.x + x, 0, position.z + z);
}

/** Ângulo a partir do centro da vista e distância, sempre fora da área do texto. */
function getDolphinPlacement(stop: "arrival" | "goal", side: 1 | -1, isNarrow: boolean) {
  if (stop === "arrival") {
    if (isNarrow) return { angle: side * 7, distance: 20 };
    return { angle: side > 0 ? -5 : -21, distance: 21 };
  }
  if (isNarrow) return { angle: side * 8, distance: 19 };
  return side > 0 ? { angle: 15, distance: 14 } : { angle: -26, distance: 16.5 };
}

/** Os golfinhos cruzam a vista, ora de um lado, ora do outro. */
export function getDolphinPath(
  stop: "arrival" | "goal",
  leap: number,
  isNarrow: boolean,
): SwimPath {
  const side = leap % 2 ? -1 : 1;
  const pose = salvadorCameraPoses[stop];
  const { angle, distance } = getDolphinPlacement(stop, side, isNarrow);
  return {
    position: placeOnSea(pose, pose.heading + angle, distance),
    heading: toHeading(pose.heading - side * 90),
  };
}

/** A baleia passa ao longe, na frente do amanhecer. */
export const whalePath: SwimPath = {
  position: placeOnSea(salvadorCameraPoses.goal, DAWN_HEADING - 4.5, 104),
  heading: toHeading(DAWN_HEADING + 128),
};
