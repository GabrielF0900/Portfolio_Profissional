import { MathUtils, Vector3 } from "three";

export interface GeographicPoint {
  latitude: number;
  longitude: number;
}

/** Converte latitude e longitude, em graus, em um ponto da esfera do planeta. */
export function toGlobePosition(
  { latitude, longitude }: GeographicPoint,
  radius = 1,
): Vector3 {
  const lat = MathUtils.degToRad(latitude);
  const lon = MathUtils.degToRad(longitude);
  return new Vector3(
    Math.cos(lat) * Math.sin(lon) * radius,
    Math.sin(lat) * radius,
    Math.cos(lat) * Math.cos(lon) * radius,
  );
}
