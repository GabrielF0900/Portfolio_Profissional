import { Matrix4, Vector3 } from "three";
import { toGlobePosition, type GeographicPoint } from "../geographic-coordinates";

export interface StationArcOptions {
  /** Ponto do planeta embaixo da estação do meio. */
  center: GeographicPoint;
  /** Inclinação do arco em relação ao leste, em radianos. */
  tilt: number;
  /** Distância entre duas estações vizinhas, em radianos. */
  spacing: number;
  radius: number;
  stationCount: number;
}

export interface StationArc {
  /** Aponta para a estação do meio. */
  centerAxis: Vector3;
  /** Aponta para onde o arco segue. */
  travelAxis: Vector3;
  /** Eixos de cada estação: x segue o arco, y aponta para longe do planeta e z para a câmera. */
  stationAxes: readonly Matrix4[];
}

const QUARTER_TURN = 90;

function createTravelAxis(centerAxis: Vector3, { center, tilt }: StationArcOptions): Vector3 {
  const east = toGlobePosition({ ...center, longitude: center.longitude + QUARTER_TURN });
  const level = east.addScaledVector(centerAxis, -east.dot(centerAxis)).normalize();
  const north = centerAxis.clone().cross(level);
  return level
    .multiplyScalar(Math.cos(tilt))
    .addScaledVector(north, Math.sin(tilt))
    .normalize();
}

/** Lugares das estações de uma seção, em um arco em volta do planeta. */
export function createStationArc(options: StationArcOptions): StationArc {
  const { center, spacing, radius, stationCount } = options;
  const centerAxis = toGlobePosition(center);
  const travelAxis = createTravelAxis(centerAxis, options);
  const stationAxes = Array.from({ length: stationCount }, (_, index) => {
    const angle = (index - (stationCount - 1) / 2) * spacing;
    const up = centerAxis
      .clone()
      .multiplyScalar(Math.cos(angle))
      .addScaledVector(travelAxis, Math.sin(angle))
      .normalize();
    const right = travelAxis
      .clone()
      .multiplyScalar(Math.cos(angle))
      .addScaledVector(centerAxis, -Math.sin(angle))
      .normalize();
    return new Matrix4()
      .makeBasis(right, up, right.clone().cross(up))
      .setPosition(up.clone().multiplyScalar(radius));
  });
  return { centerAxis, travelAxis, stationAxes };
}
