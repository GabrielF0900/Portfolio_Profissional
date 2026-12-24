import { Data3DTexture, LinearFilter, RedFormat, RepeatWrapping } from "three";
import { createParkMillerRandom } from "../math/seeded-random";

/** Pontos por lado em cada tamanho de tufo, do maior para o menor. */
const CELL_COUNTS = [4, 8, 16];
const NEIGHBOR_OFFSETS = [-1, 0, 1];

interface CellGrid {
  cells: number;
  points: Float32Array;
}

function createCellGrid(cells: number, seed: number): CellGrid {
  const random = createParkMillerRandom(seed);
  const points = new Float32Array(cells ** 3 * 3).map(() => random());
  return { cells, points };
}

/** Distância ao quadrado até o ponto mais próximo. As bordas se emendam. */
function findNearestSquaredDistance(
  { cells, points }: CellGrid,
  position: readonly [number, number, number],
): number {
  const [x, y, z] = position.map((coordinate) => coordinate * cells);
  const [column, row, layer] = [Math.floor(x), Math.floor(y), Math.floor(z)];
  const wrap = (index: number) => (index + cells) % cells;
  let nearest = Infinity;

  for (const dz of NEIGHBOR_OFFSETS) {
    for (const dy of NEIGHBOR_OFFSETS) {
      for (const dx of NEIGHBOR_OFFSETS) {
        const cell = wrap(layer + dz) * cells * cells + wrap(row + dy) * cells + wrap(column + dx);
        const offsetX = column + dx + points[cell * 3] - x;
        const offsetY = row + dy + points[cell * 3 + 1] - y;
        const offsetZ = layer + dz + points[cell * 3 + 2] - z;
        nearest = Math.min(nearest, offsetX ** 2 + offsetY ** 2 + offsetZ ** 2);
      }
    }
  }
  return nearest;
}

/** Tufos de nuvem em volume, que se repetem sem emenda. */
export function createTuftTexture(size: number): Data3DTexture {
  const grids = CELL_COUNTS.map((cells, index) => createCellGrid(cells, 91 + index * 733));
  const data = new Uint8Array(size ** 3);

  for (let index = 0; index < data.length; index++) {
    const x = index % size;
    const y = Math.floor(index / size) % size;
    const z = Math.floor(index / (size * size));
    let density = 0;
    let amplitude = 0.6;
    for (const grid of grids) {
      const distance = Math.sqrt(
        findNearestSquaredDistance(grid, [x / size, y / size, z / size]),
      );
      density += amplitude * (1 - Math.min(1, distance * 1.05));
      amplitude *= 0.45;
    }
    data[index] = Math.min(255, density * 300);
  }

  const texture = new Data3DTexture(data, size, size, size);
  texture.format = RedFormat;
  texture.unpackAlignment = 1;
  texture.wrapS = texture.wrapT = texture.wrapR = RepeatWrapping;
  texture.minFilter = texture.magFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}
