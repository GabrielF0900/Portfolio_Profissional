import { Vector3 } from "three";
import type { MeteorPath } from "./Meteor";

const PATH_ATTEMPTS = 24;

function randomVector(): Vector3 {
  return new Vector3(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1);
}

/** Caminho raspando a atmosfera, no pedaço escuro do planeta que está à vista. */
export function findPathOverNightSide(
  cameraPosition: Vector3,
  sunDirection: Vector3,
): MeteorPath | null {
  const towardsCamera = cameraPosition.clone().normalize();
  const horizonAngle = Math.acos(1 / cameraPosition.length());

  for (let attempt = 0; attempt < PATH_ATTEMPTS; attempt++) {
    const start = towardsCamera
      .clone()
      .applyAxisAngle(
        randomVector().cross(towardsCamera).normalize(),
        horizonAngle * (0.35 + Math.random() * 0.6),
      );
    if (start.dot(sunDirection) > 0.02) continue;
    const end = start
      .clone()
      .applyAxisAngle(randomVector().cross(start).normalize(), 0.16 + Math.random() * 0.16);
    return {
      start: start.multiplyScalar(1.045),
      end: end.multiplyScalar(1.006),
      durationSeconds: 1.2 + Math.random() * 0.7,
      brightness: 0.9,
    };
  }
  return null;
}
