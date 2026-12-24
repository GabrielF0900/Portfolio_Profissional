import { Matrix4, Vector3 } from "three";
import { toGlobePosition } from "@/shared/three/geographic-coordinates";

const ROUTE_RADIUS = 1.046;
const STATION_SCALE = 0.058;

/** As quatro estações e o ponto para onde a rota segue depois delas. */
const waypoints = [
  { latitude: -8.5, longitude: -37 },
  { latitude: -1.5, longitude: -42.6 },
  { latitude: 5.5, longitude: -48.2 },
  { latitude: 12.5, longitude: -53.8 },
  { latitude: 19.5, longitude: -59.4 },
].map((point) => toGlobePosition(point, ROUTE_RADIUS));

export const stationPositions = waypoints.slice(0, -1);
export const routeEnd = waypoints[waypoints.length - 1];

/** Eixos de cada estação: x segue a rota, y aponta para cima e z para a câmera. */
export const stationAxes = stationPositions.map((position, index) => {
  const up = position.clone().normalize();
  const toNext = waypoints[index + 1].clone().sub(position);
  const right = toNext.addScaledVector(up, -toNext.dot(up)).normalize();
  const forward = right.clone().cross(up);
  return new Matrix4().makeBasis(right, up, forward).setPosition(position);
});

export const stationPlacements = stationAxes.map((axes) =>
  axes.clone().multiply(new Matrix4().makeScale(STATION_SCALE, STATION_SCALE, STATION_SCALE)),
);

/** Leva um ponto do desenho de uma estação para o espaço do planeta. */
export function toWorldPosition(stationIndex: number, x: number, y: number, z: number): Vector3 {
  return new Vector3(x, y, z).applyMatrix4(stationPlacements[stationIndex]);
}
