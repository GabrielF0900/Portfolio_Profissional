import type { BufferGeometry } from "three";
import { lerp } from "@/shared/math/interpolation";
import { createGeometry } from "@/shared/three/create-geometry";
import type { ColoredPart } from "@/shared/three/merge-colored-geometries";

/** Contorno do escudo, visto de cima, em pares x e z. */
const outline = [
  [0, 0.62],
  [0.17, 0.5],
  [0.375, 0.06],
  [0.375, -0.06],
  [0.17, -0.5],
  [0, -0.62],
  [-0.17, -0.5],
  [-0.375, -0.06],
  [-0.375, 0.06],
  [-0.17, 0.5],
] as const;

const LAYER_COUNT = 5;
const ANGULAR_STEPS = 120;
const RADIAL_STEPS = 14;

/** Ponto do contorno, com cada lado puxado para dentro como um tecido esticado. */
function getOutlinePoint(turn: number): { x: number; z: number } {
  const side = Math.floor(turn * outline.length) % outline.length;
  const progress = turn * outline.length - Math.floor(turn * outline.length);
  const [startX, startZ] = outline[side];
  const [endX, endZ] = outline[(side + 1) % outline.length];
  const tension = 1 - 0.045 * Math.sin(Math.PI * progress);
  return { x: lerp(startX, endX, progress) * tension, z: lerp(startZ, endZ, progress) * tension };
}

function createMembrane(layer: number): BufferGeometry {
  const positions: number[] = [];
  const indices: number[] = [];
  const layerScale = 1 - layer * 0.018;

  for (let step = 0; step <= ANGULAR_STEPS; step++) {
    const turn = step / ANGULAR_STEPS;
    const { x, z } = getOutlinePoint(turn);
    const ripple = Math.sin(turn * 2 * Math.PI * 9 + layer * 1.3) * 0.0042;
    for (let ring = 0; ring <= RADIAL_STEPS; ring++) {
      const reach = ring / RADIAL_STEPS;
      const spacing = -layer * (0.007 + 0.0165 * reach * reach);
      const height = spacing + 0.03 * reach * reach + ripple * reach * (1 - reach);
      positions.push(x * reach * layerScale, height, z * reach * layerScale);
    }
  }
  for (let step = 0; step < ANGULAR_STEPS; step++) {
    for (let ring = 0; ring < RADIAL_STEPS; ring++) {
      const current = step * (RADIAL_STEPS + 1) + ring;
      const next = current + RADIAL_STEPS + 1;
      indices.push(current, next, current + 1, next, next + 1, current + 1);
    }
  }

  const geometry = createGeometry({ position: [positions, 3] });
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/** Cinco membranas, mais afastadas nas bordas. O vermelho da cor guarda o número da camada. */
export function createSunshieldParts(): ColoredPart[] {
  return Array.from({ length: LAYER_COUNT }, (_, layer) => ({
    geometry: createMembrane(layer),
    color: [layer / (LAYER_COUNT - 1), 0, 0],
  }));
}
