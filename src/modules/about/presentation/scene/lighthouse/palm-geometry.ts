import { CylinderGeometry, type BufferGeometry } from "three";
import { createFacetedGeometry } from "@/shared/three/create-geometry";
import type { ColoredPart } from "@/shared/three/merge-colored-geometries";
import type { Point3 } from "../solid/rod-geometry";

interface Palm {
  x: number;
  z: number;
  height: number;
  lean: number;
}

const BASE_HEIGHT = 0.5;
const TRUNK_SEGMENTS = 7;
const LEAVES = 11;
const LEAF_STEPS = 8;

const palms: readonly Palm[] = [
  { x: -5.6, z: 0.6, height: 3.7, lean: -0.7 },
  { x: -4.9, z: 2, height: 3, lean: -0.45 },
  { x: 5.3, z: 1.2, height: 3.4, lean: 0.65 },
  { x: -5, z: -1.8, height: 4.3, lean: 0.4 },
];

/** Pedaço do tronco, que se inclina cada vez mais até a copa. */
function createTrunkSegment({ x, z, height, lean }: Palm, index: number): BufferGeometry {
  const segmentHeight = (height / TRUNK_SEGMENTS) * 1.04;
  const segment = new CylinderGeometry(0.045, 0.055, segmentHeight, 6);
  const { position } = segment.attributes;
  for (let i = 0; i < position.count; i++) {
    const progress = (index + position.getY(i) / segmentHeight + 0.5) / TRUNK_SEGMENTS;
    position.setXYZ(
      i,
      position.getX(i) + x + lean * progress * progress,
      BASE_HEIGHT + height * progress,
      position.getZ(i) + z,
    );
  }
  segment.computeVertexNormals();
  return segment;
}

function getLeafWidth(progress: number): number {
  return 0.2 * Math.sin(Math.PI * Math.min(1, progress * 0.9 + 0.12));
}

/** Folha que sobe, arqueia e cai, com as duas metades dobradas para baixo. */
function createLeaf({ x, z, height, lean }: Palm, index: number): BufferGeometry {
  const angle = (index / LEAVES) * 2 * Math.PI + x;
  const length = 1.15 + 0.35 * Math.sin(index * 5 + x);
  const directionX = Math.cos(angle);
  const directionZ = Math.sin(angle);

  const getRibPoint = (progress: number): Point3 => [
    x + lean + directionX * length * progress,
    BASE_HEIGHT + height + 0.42 * progress - 1.25 * progress * progress,
    z + directionZ * length * progress,
  ];
  const getEdgePoint = (progress: number, side: number): Point3 => {
    const [ribX, ribY, ribZ] = getRibPoint(progress);
    const width = getLeafWidth(progress);
    return [ribX - directionZ * width * side, ribY - width * 0.75, ribZ + directionX * width * side];
  };

  const positions: number[] = [];
  for (let step = 0; step < LEAF_STEPS; step++) {
    const start = step / LEAF_STEPS;
    const end = (step + 1) / LEAF_STEPS;
    for (const side of [-1, 1]) {
      positions.push(...getRibPoint(start), ...getRibPoint(end), ...getEdgePoint(end, side));
      positions.push(...getRibPoint(start), ...getEdgePoint(end, side), ...getEdgePoint(start, side));
    }
  }
  return createFacetedGeometry(positions);
}

/** Coqueiros em volta do forte. */
export function createPalmParts(): ColoredPart[] {
  return palms.flatMap((palm) => [
    ...Array.from({ length: TRUNK_SEGMENTS }, (_, i): ColoredPart => ({
      geometry: createTrunkSegment(palm, i),
      color: [0.2, 0.15, 0.11],
    })),
    ...Array.from({ length: LEAVES }, (_, i): ColoredPart => ({
      geometry: createLeaf(palm, i),
      color: [0.09, 0.19, 0.1],
    })),
  ]);
}
