import { Matrix4, Vector3 } from "three";
import { toGlobePosition } from "@/shared/three/geographic-coordinates";

export const ORBIT_RADIUS = 1.085;
export const STATION_SCALE = 0.062;
const ORBIT_TILT = 0.3;
/** Distância entre dois satélites vizinhos, em radianos. */
const STATION_SPACING = 0.345;

/** Dois eixos perpendiculares que definem o plano da órbita. O primeiro aponta para o satélite do meio. */
export const orbitCenterAxis = toGlobePosition({ latitude: 9, longitude: 6 });
export const orbitTravelAxis = createTravelAxis();
export const orbitNormal = orbitCenterAxis.clone().cross(orbitTravelAxis);

function createTravelAxis(): Vector3 {
  const east = toGlobePosition({ latitude: 9, longitude: 96 });
  const level = east.addScaledVector(orbitCenterAxis, -east.dot(orbitCenterAxis)).normalize();
  const north = orbitCenterAxis.clone().cross(level);
  return level
    .multiplyScalar(Math.cos(ORBIT_TILT))
    .addScaledVector(north, Math.sin(ORBIT_TILT))
    .normalize();
}

/** Eixos de cada satélite: x segue a órbita, y aponta para longe do planeta e z para a câmera. */
export const stationAxes = [-2, -1, 0, 1, 2].map((step) => {
  const angle = step * STATION_SPACING;
  const up = orbitCenterAxis
    .clone()
    .multiplyScalar(Math.cos(angle))
    .addScaledVector(orbitTravelAxis, Math.sin(angle))
    .normalize();
  const right = orbitTravelAxis
    .clone()
    .multiplyScalar(Math.cos(angle))
    .addScaledVector(orbitCenterAxis, -Math.sin(angle))
    .normalize();
  return new Matrix4()
    .makeBasis(right, up, right.clone().cross(up))
    .setPosition(up.clone().multiplyScalar(ORBIT_RADIUS));
});

export const stationPositions = stationAxes.map((axes) =>
  new Vector3().setFromMatrixPosition(axes),
);

export const stationPlacements = stationAxes.map((axes) =>
  axes.clone().multiply(new Matrix4().makeScale(STATION_SCALE, STATION_SCALE, STATION_SCALE)),
);
