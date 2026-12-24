import { Matrix4, Vector3 } from "three";
import { createStationArc } from "@/shared/three/orbital-section/station-arc";

export const ORBIT_RADIUS = 1.085;
export const STATION_SCALE = 0.062;

const orbit = createStationArc({
  center: { latitude: 9, longitude: 6 },
  tilt: 0.3,
  spacing: 0.345,
  radius: ORBIT_RADIUS,
  stationCount: 5,
});

/** Dois eixos perpendiculares que definem o plano da órbita. O primeiro aponta para o satélite do meio. */
export const orbitCenterAxis = orbit.centerAxis;
export const orbitTravelAxis = orbit.travelAxis;
export const orbitNormal = orbitCenterAxis.clone().cross(orbitTravelAxis);

export const { stationAxes } = orbit;

export const stationPositions = stationAxes.map((axes) =>
  new Vector3().setFromMatrixPosition(axes),
);

export const stationPlacements = stationAxes.map((axes) =>
  axes.clone().multiply(new Matrix4().makeScale(STATION_SCALE, STATION_SCALE, STATION_SCALE)),
);
