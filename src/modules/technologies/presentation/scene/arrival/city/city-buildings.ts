import { BoxGeometry, ShaderMaterial, type InstancedMesh } from "three";
import { createSeededRandom, type RandomSource } from "@/shared/math/seeded-random";
import type { StationContext } from "@/shared/three/station/station-context";
import { createInstances, type Placement } from "../instanced-objects";
import cityBuildingsFragment from "../shaders/city-buildings.frag.glsl";
import cityBuildingsVertex from "../shaders/city-buildings.vert.glsl";
import { duskChunks } from "../shaders/dusk-chunks";

const CITY_SEED = 7;
const BLOCK_SIZE = 48;
/** Cada quarteirão tem quatro lotes, dois em cada direção. */
const LOT_CENTER = 9;
const LOTS = [
  [-1, -1],
  [1, 1],
  [1, -1],
  [-1, 1],
] as const;
/** Parte dos lotes que fica vazia, como praça ou estacionamento. */
const EMPTY_LOTS = 0.14;
const BLOCKS = { fromColumn: -13, toColumn: 13, fromRow: -17, toRow: 6 };
const FIRST_ROW_Z = 81;
/** Bairro das torres, no horizonte à esquerda do prédio. */
const DOWNTOWN = { x: -40, z: -480, radiusX: 330, radiusZ: 260 };
const TOWER_HEIGHT = 46;

/** O terreno do datacenter e o caminho da câmera ficam livres. */
function isReserved(x: number, z: number): boolean {
  const isSite = Math.abs(x) < 84 && z > -88 && z < 96;
  const isFlightPath = Math.abs(x) < (z < 190 ? 60 : 30) && z > 90;
  return isSite || isFlightPath;
}

function getDowntownProximity(x: number, z: number): number {
  const { x: centerX, z: centerZ, radiusX, radiusZ } = DOWNTOWN;
  return Math.exp(-(((x - centerX) / radiusX) ** 2 + ((z - centerZ) / radiusZ) ** 2));
}

function createBlock(x: number, z: number, lots: number, random: RandomSource): Placement[] {
  const downtown = getDowntownProximity(x, z);
  return LOTS.slice(0, lots).flatMap(([side, front]) => {
    if (random() < EMPTY_LOTS) return [];
    const prominence = random() < 0.62 ? 1 : 0.35;
    const height = 8 + random() * 16 + downtown * (30 + random() * 95) * prominence;
    const width = 9.5 + random() * 6.5;
    const depth = 9.5 + random() * 6.5;
    const base: Placement = {
      x: x + side * LOT_CENTER,
      z: z + front * LOT_CENTER,
      scale: [width, height, depth],
      seed: random(),
    };
    if (height < TOWER_HEIGHT || random() < 0.35) return [base];
    /* torres ganham um andar recuado no alto, e a cidade deixa de ser só caixas */
    const crown: Placement = {
      ...base,
      y: height,
      scale: [width * 0.62, height * (0.12 + random() * 0.16), depth * 0.62],
    };
    return [base, crown];
  });
}

/** Quarteirões em volta do datacenter, mais altos em direção ao centro. */
export function createCityBuildings({ uniforms, isCompact }: StationContext): InstancedMesh {
  const random = createSeededRandom(CITY_SEED);
  const placements: Placement[] = [];
  for (let column = BLOCKS.fromColumn; column <= BLOCKS.toColumn; column++) {
    for (let row = BLOCKS.fromRow; row <= BLOCKS.toRow; row++) {
      const x = column * BLOCK_SIZE;
      const z = FIRST_ROW_Z + row * BLOCK_SIZE;
      if (isReserved(x, z)) continue;
      placements.push(...createBlock(x, z, isCompact ? 2 : LOTS.length, random));
    }
  }
  return createInstances(
    new BoxGeometry(1, 1, 1).translate(0, 0.5, 0),
    new ShaderMaterial({
      uniforms,
      vertexShader: cityBuildingsVertex,
      fragmentShader: duskChunks + cityBuildingsFragment,
    }),
    placements,
  );
}
