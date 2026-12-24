import {
  BoxGeometry,
  ConeGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Shape,
  SphereGeometry,
  TorusGeometry,
  type BufferGeometry,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { ColoredPart, Rgb } from "../merge-colored-geometries";
import { createTubeThrough, placed, rotated } from "./part-geometry";

export type Point3 = readonly [x: number, y: number, z: number];

interface Turnable {
  /** Giro em radianos, em cada eixo, antes de ir para o lugar. */
  turn?: Point3;
}

const FULL_TURN = 2 * Math.PI;
/** O arredondamento precisa ser menor que metade do lado. */
const ROUNDING_LIMIT = 2.01;

function createPart(
  geometry: BufferGeometry,
  at: Point3,
  color: Rgb,
  { turn = [0, 0, 0] }: Turnable,
): ColoredPart {
  return { geometry: placed(rotated(geometry, ...turn), ...at), color };
}

export function box(size: Point3, at: Point3, color: Rgb, options: Turnable = {}): ColoredPart {
  return createPart(new BoxGeometry(...size), at, color, options);
}

export function roundedBox(
  size: Point3,
  at: Point3,
  color: Rgb,
  { rounding = 0.03, ...options }: Turnable & { rounding?: number } = {},
): ColoredPart {
  const radius = Math.min(rounding, ...size.map((side) => side / ROUNDING_LIMIT));
  return createPart(new RoundedBoxGeometry(...size, 2, radius), at, color, options);
}

export function cylinder(
  [topRadius, bottomRadius, height]: Point3,
  at: Point3,
  color: Rgb,
  { sides = 28, ...options }: Turnable & { sides?: number } = {},
): ColoredPart {
  const geometry = new CylinderGeometry(topRadius, bottomRadius, height, sides);
  return createPart(geometry, at, color, options);
}

export function cone(
  [radius, height]: readonly [number, number],
  at: Point3,
  color: Rgb,
  { sides = 20, ...options }: Turnable & { sides?: number } = {},
): ColoredPart {
  return createPart(new ConeGeometry(radius, height, sides), at, color, options);
}

export function sphere(
  radius: number,
  at: Point3,
  color: Rgb,
  { stretch = [1, 1, 1] }: { stretch?: Point3 } = {},
): ColoredPart {
  return createPart(new SphereGeometry(radius, 24, 16).scale(...stretch), at, color, {});
}

/** Metade de cima de uma esfera. */
export function dome(radius: number, at: Point3, color: Rgb, stretch: Point3): ColoredPart {
  const geometry = new SphereGeometry(radius, 28, 14, 0, FULL_TURN, 0, Math.PI / 2);
  return createPart(geometry.scale(...stretch), at, color, {});
}

export function ring(
  [radius, thickness]: readonly [number, number],
  at: Point3,
  color: Rgb,
  { arc = FULL_TURN, ...options }: Turnable & { arc?: number } = {},
): ColoredPart {
  return createPart(new TorusGeometry(radius, thickness, 10, 48, arc), at, color, options);
}

export function tube(
  points: readonly Point3[],
  radius: number,
  color: Rgb,
  segments = 30,
): ColoredPart {
  return { geometry: createTubeThrough(points, radius, segments), color };
}

/** Chapa com o contorno desenhado e as bordas chanfradas. */
export function plate(
  drawOutline: (shape: Shape) => void,
  { depth, bevel, at, color }: { depth: number; bevel: number; at: Point3; color: Rgb },
): ColoredPart {
  const shape = new Shape();
  drawOutline(shape);
  const geometry = new ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 20,
  });
  return createPart(geometry, at, color, {});
}

/** Contorno de um retângulo de cantos redondos, com o centro na origem. */
export function drawRoundedRectangle(width: number, height: number, radius: number) {
  const [right, top] = [width / 2, height / 2];
  return (shape: Shape) => {
    shape.moveTo(-right + radius, -top);
    shape.lineTo(right - radius, -top);
    shape.quadraticCurveTo(right, -top, right, -top + radius);
    shape.lineTo(right, top - radius);
    shape.quadraticCurveTo(right, top, right - radius, top);
    shape.lineTo(-right + radius, top);
    shape.quadraticCurveTo(-right, top, -right, top - radius);
    shape.lineTo(-right, -top + radius);
    shape.quadraticCurveTo(-right, -top, -right + radius, -top);
  };
}

/** Liga os pontos com retas, para usar como contorno de uma chapa. */
export function drawPolygon(points: readonly (readonly [number, number])[]) {
  return (shape: Shape) => {
    points.forEach(([x, y], index) => (index === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y)));
  };
}
