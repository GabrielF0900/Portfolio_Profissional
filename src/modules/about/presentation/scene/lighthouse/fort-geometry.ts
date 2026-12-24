import {
  BoxGeometry,
  CylinderGeometry,
  IcosahedronGeometry,
  SphereGeometry,
  type BufferGeometry,
} from "three";
import { createSeededRandom } from "@/shared/math/seeded-random";
import { createFacetedGeometry } from "@/shared/three/create-geometry";
import type { ColoredPart, Rgb } from "@/shared/three/merge-colored-geometries";
import type { Point3 } from "../solid/rod-geometry";

const CORNERS = 10;
const LIMESTONE: Rgb = [0.8, 0.76, 0.68];
const LIMESTONE_TRIM: Rgb = [0.9, 0.86, 0.78];
const LIT_WINDOW: Rgb = [3.2, 1.75, 0.72];
const LANTERN: Rgb = [4, 2.5, 1.2];
const FULL_TURN = Math.PI * 2;

/** Planta em estrela do Forte de Santo Antônio da Barra. */
const starCorners = Array.from({ length: CORNERS }, (_, i) => {
  const angle = (i / CORNERS) * 2 * Math.PI + 0.31;
  const radius = i % 2 ? 3.15 : 4.35;
  return { x: Math.cos(angle) * radius, z: Math.sin(angle) * radius * 0.86 };
});

function getNextCorner(index: number) {
  return starCorners[(index + 1) % CORNERS];
}

function createWall(
  base: { height: number; scale: number },
  top: { height: number; scale: number },
): BufferGeometry {
  const positions = starCorners.flatMap((corner, i) => {
    const next = getNextCorner(i);
    const baseLeft: Point3 = [corner.x * base.scale, base.height, corner.z * base.scale];
    const baseRight: Point3 = [next.x * base.scale, base.height, next.z * base.scale];
    const topRight: Point3 = [next.x * top.scale, top.height, next.z * top.scale];
    const topLeft: Point3 = [corner.x * top.scale, top.height, corner.z * top.scale];
    return [baseLeft, baseRight, topRight, baseLeft, topRight, topLeft].flat();
  });
  return createFacetedGeometry(positions);
}

function createCourtyard(height: number): BufferGeometry {
  return createFacetedGeometry(
    starCorners.flatMap((corner, i) => {
      const next = getNextCorner(i);
      return [0, height, 0, next.x, height, next.z, corner.x, height, corner.z];
    }),
  );
}

function createWalls(): ColoredPart[] {
  return [
    {
      geometry: createWall({ height: 0.4, scale: 1.06 }, { height: 1.75, scale: 1 }),
      color: LIMESTONE,
    },
    {
      geometry: createWall({ height: 1.75, scale: 1.045 }, { height: 1.88, scale: 1.045 }),
      color: LIMESTONE_TRIM,
    },
    {
      geometry: createWall({ height: 1.88, scale: 1 }, { height: 2.12, scale: 1 }),
      color: LIMESTONE,
    },
    { geometry: createCourtyard(1.76), color: [0.4, 0.38, 0.35] },
  ];
}

/** Guaritas nas pontas da estrela e lampiões no meio de cada muro. */
function createWatchtowersAndLanterns(): ColoredPart[] {
  return starCorners.flatMap((corner, i): ColoredPart[] => {
    const next = getNextCorner(i);
    const lantern: ColoredPart = {
      geometry: new SphereGeometry(0.055, 8, 6).translate(
        ((corner.x + next.x) / 2) * 1.05,
        1.62,
        ((corner.z + next.z) / 2) * 1.05,
      ),
      color: LANTERN,
    };
    if (i % 2) return [lantern];
    const x = corner.x * 0.99;
    const z = corner.z * 0.99;
    return [
      lantern,
      { geometry: new CylinderGeometry(0.24, 0.17, 0.8, 10).translate(x, 2.2, z), color: LIMESTONE },
      {
        geometry: new SphereGeometry(0.25, 10, 6, 0, FULL_TURN, 0, Math.PI / 2).translate(x, 2.6, z),
        color: [0.55, 0.26, 0.18],
      },
    ];
  });
}

function createKeeperHouse(): ColoredPart[] {
  const roof = new CylinderGeometry(0.02, 0.92, 0.5, 4, 1);
  roof.rotateY(Math.PI / 4).scale(1.85, 1, 0.95).translate(-1.55, 2.92, 0.7);
  const windows = [-2.35, -1.85, -0.75].flatMap((x): ColoredPart[] => [
    { geometry: new BoxGeometry(0.2, 0.3, 0.04).translate(x, 2.32, 1.29), color: LIT_WINDOW },
    { geometry: new BoxGeometry(0.28, 0.05, 0.06).translate(x, 2.5, 1.29), color: LIMESTONE_TRIM },
  ]);
  return [
    { geometry: new BoxGeometry(2.3, 0.95, 1.15).translate(-1.55, 2.2, 0.7), color: [0.86, 0.83, 0.77] },
    { geometry: roof, color: [0.42, 0.17, 0.11] },
    { geometry: new BoxGeometry(0.3, 0.56, 0.04).translate(-1.28, 2.12, 1.29), color: [0.2, 0.11, 0.07] },
    ...windows,
    /* janelas da torre */
    { geometry: new BoxGeometry(0.12, 0.2, 0.03).translate(1.05, 3.15, 0.8), color: LIT_WINDOW },
    { geometry: new BoxGeometry(0.12, 0.2, 0.03).translate(1.05, 5.05, 0.67), color: LIT_WINDOW },
  ];
}

function createRockGeometry(size: number, seed: number): BufferGeometry {
  const rock = new IcosahedronGeometry(size, 1);
  const { position } = rock.attributes;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const y = position.getY(i);
    const z = position.getZ(i);
    const bulge = 0.78 + 0.42 * Math.abs(Math.sin(x * 5.1 + seed) * Math.cos(z * 4.3 + y * 3.7));
    position.setXYZ(i, x * bulge * 1.25, y * bulge * 0.62, z * bulge);
  }
  rock.computeVertexNormals();
  return rock;
}

function createRocks(count: number): ColoredPart[] {
  const random = createSeededRandom(5);
  const rocks = Array.from({ length: count }, (_, i): ColoredPart => {
    const angle = random() * 2 * Math.PI;
    const distance = 4.6 + random() * 2.6;
    const size = 0.35 + random() * 1.15;
    return {
      geometry: createRockGeometry(size, i).translate(
        Math.cos(angle) * distance * 1.18,
        -0.05 + random() * 0.18,
        Math.sin(angle) * distance * 0.88,
      ),
      color: [0.11, 0.115, 0.13],
    };
  });
  const ground = new CylinderGeometry(5.6, 6.6, 0.9, 28).scale(1.15, 1, 0.85).translate(0, 0.15, 0);
  return [...rocks, { geometry: ground, color: [0.1, 0.11, 0.105] }];
}

/** Rochas, forte e casa do faroleiro. */
export function createFortParts(isCompact: boolean): ColoredPart[] {
  return [
    ...createRocks(isCompact ? 34 : 60),
    ...createWalls(),
    ...createWatchtowersAndLanterns(),
    ...createKeeperHouse(),
  ];
}
