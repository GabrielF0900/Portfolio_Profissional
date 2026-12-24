import { Vector3 } from "three";
import { technologyAreasData } from "../../infrastructure/technologies-data";

/** Uma unidade da cena é um metro. O corredor segue no sentido negativo de z. */
export const FACADE_Z = 14;
export const CORRIDOR_START_Z = 14;
export const CORRIDOR_END_Z = -30.2;
export const CORRIDOR_HEIGHT = 3.1;
export const CORRIDOR_HALF_WIDTH = 3.12;
/** Distância entre o eixo do corredor e o centro de cada fileira de servidores. */
export const SERVER_ROW_X = 2.62;

/** Centro da luz que liga as habilidades, no meio da sala redonda. */
export const CORE_POSITION = new Vector3(0, 1.95, -36.6);
export const CORE_ROOM_RADIUS = 7.6;
export const CORE_ROOM_HEIGHT = 6.4;

const FIRST_RACK_Z = -5;
export const RACK_SPACING = 5.4;

/** Medidas da parte de dentro dos racks em destaque. */
export const RACK = { width: 2.5, height: 2.1, depth: 0.74, base: 0.14 } as const;

/** Lugar de cada rack ao longo do corredor, na ordem das áreas. */
export const rackPositions: readonly number[] = technologyAreasData.map(
  (_, index) => FIRST_RACK_Z - index * RACK_SPACING,
);

/** Para onde o rack vai quando sai da fila e se vira para a pessoa. */
export function getRackDisplay(index: number, isNarrow: boolean) {
  const z = rackPositions[index];
  return isNarrow ? { x: 0, z: z + 0.2, rotation: -0.1 } : { x: 1.42, z, rotation: -0.52 };
}

/** As medidas que os shaders também usam. */
export const layoutDefines = {
  CORRIDOR_END_Z: CORRIDOR_END_Z.toFixed(2),
  CORE_Y: CORE_POSITION.y.toFixed(2),
  CORE_Z: CORE_POSITION.z.toFixed(2),
  CORE_ROOM_HEIGHT: CORE_ROOM_HEIGHT.toFixed(2),
};
