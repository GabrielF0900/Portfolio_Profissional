import { Matrix4, Vector3 } from "three";
import { createStationArc } from "@/shared/three/orbital-section/station-arc";

export const STATION_SCALE = 0.062;
const FEATURED_PROJECT_COUNT = 5;
/** Onde o índice flutua em relação ao último projeto, na escala da estação. */
const INDEX_OFFSET = { right: 7.5, up: 1.2 };

/** Arco sobre as Américas e o Atlântico. */
const { stationAxes: projectAxes } = createStationArc({
  center: { latitude: 4, longitude: -52 },
  tilt: -0.34,
  spacing: 0.33,
  radius: 1.075,
  stationCount: FEATURED_PROJECT_COUNT,
});

function createIndexAxes(): Matrix4 {
  const { right, up } = INDEX_OFFSET;
  const offset = new Matrix4().makeTranslation(right * STATION_SCALE, up * STATION_SCALE, 0);
  return projectAxes[FEATURED_PROJECT_COUNT - 1].clone().multiply(offset);
}

/** Eixos das cinco arquiteturas e do índice dos outros projetos, na ordem da visita. */
export const stationAxes = [...projectAxes, createIndexAxes()];

export const stationPlacements = stationAxes.map((axes) =>
  axes.clone().multiply(new Matrix4().makeScale(STATION_SCALE, STATION_SCALE, STATION_SCALE)),
);

export const projectPositions = projectAxes.map((axes) =>
  new Vector3().setFromMatrixPosition(axes),
);

/** Lugar de cada projeto na superfície do planeta, com os mesmos eixos da estação. */
export const groundPlacements = projectAxes.map((axes, index) =>
  axes.clone().setPosition(projectPositions[index].clone().setLength(1.001)),
);
