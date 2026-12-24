import { MathUtils, Vector3 } from "three";

/** Vetor que aponta para um rumo da bússola. Zero graus é o norte da cena, em -z. */
export function toCompassDirection(heading: number, elevation = 0, distance = 1): Vector3 {
  const yaw = MathUtils.degToRad(heading);
  const pitch = MathUtils.degToRad(elevation);
  return new Vector3(
    Math.sin(yaw) * Math.cos(pitch),
    Math.sin(pitch),
    -Math.cos(yaw) * Math.cos(pitch),
  ).multiplyScalar(distance);
}
