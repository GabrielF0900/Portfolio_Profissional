import { Matrix4, Vector3 } from "three";
import { toGlobePosition } from "@/shared/three/geographic-coordinates";
import { connectedCitiesData } from "../../infrastructure/connected-cities-data";

export const STATION_SCALE = 0.062;
/** Altura dos objetos de contato, em raios do planeta. */
const STATION_RADIUS = 1.085;

/** x para a direita, y para longe do planeta e z para a câmera, sobre Salvador. */
function createStationAxes(): Matrix4 {
  const up = toGlobePosition(connectedCitiesData.salvador);
  const right = new Vector3(0, 1, 0).cross(up).normalize();
  return new Matrix4()
    .makeBasis(right, up, right.clone().cross(up))
    .setPosition(up.clone().multiplyScalar(STATION_RADIUS));
}

export const stationAxes = createStationAxes();
export const stationPlacement = stationAxes
  .clone()
  .multiply(new Matrix4().makeScale(STATION_SCALE, STATION_SCALE, STATION_SCALE));

/** Altura do chão de Salvador, na escala da estação. */
export const GROUND_Y = -(STATION_RADIUS - 1.002) / STATION_SCALE;

/** Canto que cada objeto ocupa: esquerda ou direita, em cima ou embaixo. */
export interface ContactCorner {
  side: -1 | 1;
  row: "top" | "bottom";
}

/** Centro do objeto na estação. No celular, as duas colunas se aproximam. */
export function getCornerPosition({ side, row }: ContactCorner, isNarrow: boolean) {
  return { x: side * (isNarrow ? 0.42 : 0.68), y: row === "top" ? 0.6 : -0.54 };
}
