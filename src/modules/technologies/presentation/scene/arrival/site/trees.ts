import { CylinderGeometry, IcosahedronGeometry, type BufferGeometry } from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { clamp } from "@/shared/math/interpolation";
import type { RandomSource } from "@/shared/math/seeded-random";
import type { ColoredPart, Rgb } from "@/shared/three/merge-colored-geometries";
import type { Placement } from "../instanced-objects";

const TRUNK: Rgb = [0.22, 0.15, 0.1];
/** Tufos da copa: posição e raio. */
const tufts = [
  { x: 0, y: 3.4, z: 0, radius: 1.5 },
  { x: 0.8, y: 2.8, z: 0.4, radius: 1.05 },
  { x: -0.8, y: 3, z: -0.3, radius: 1.1 },
  { x: 0.1, y: 4.4, z: 0.2, radius: 1 },
] as const;

/** Mais clara no alto, onde a luz do céu bate. */
function getLeafColor(_x: number, y: number): Rgb {
  const light = clamp((y - 1.8) / 3.4);
  return [0.08 + 0.16 * light, 0.26 + 0.34 * light, 0.13 + 0.05 * light];
}

function createTuft(radius: number): BufferGeometry {
  const faceted = new IcosahedronGeometry(radius, 3);
  faceted.deleteAttribute("normal");
  faceted.deleteAttribute("uv");
  /* com os vértices unidos, a luz corre pela copa sem mostrar as faces */
  const tuft = mergeVertices(faceted);
  const { position } = tuft.attributes;
  for (let i = 0; i < position.count; i++) {
    const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)];
    const bump = 1 + 0.13 * Math.sin(x * 5 + y * 3) * Math.cos(z * 6);
    position.setXYZ(i, x * bump, y * bump, z * bump);
  }
  tuft.computeVertexNormals();
  return tuft;
}

export function createTreeParts(): ColoredPart[] {
  return [
    { geometry: new CylinderGeometry(0.12, 0.2, 2.2, 7).translate(0, 1.1, 0), color: TRUNK },
    ...tufts.map(({ x, y, z, radius }) => ({
      geometry: createTuft(radius).translate(x, y, z),
      color: getLeafColor,
    })),
  ];
}

/** Fileiras em volta do estacionamento, da rua e da grade. */
export function placeTrees(random: RandomSource): Placement[] {
  const placements: Placement[] = [];
  const plant = (x: number, z: number, smallest: number, variation: number) => {
    const size = smallest + random() * variation;
    placements.push({ x, z, turn: random() * 6, scale: [size, size, size] });
  };
  for (let index = 0; index < 13; index++) {
    for (const side of [-1, 1]) {
      plant(side * (38.5 + random() * 1.5), 54 - index * 8.4 + random() * 2, 0.9, 0.5);
      if (index < 4) plant(side * (14 + index * 7.5), 58 + random() * 2, 0.85, 0.4);
      plant(side * 55.5, 58 - index * 9 + random() * 3, 1, 0.5);
    }
  }
  return placements;
}
