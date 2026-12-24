import { BufferAttribute, type BufferGeometry } from "three";
import { lerp, smoothStep } from "@/shared/math/interpolation";
import { createGeometry } from "@/shared/three/create-geometry";
import type { Rgb } from "@/shared/three/merge-colored-geometries";
import type { Point3 } from "../solid/rod-geometry";

const LENGTH_STEPS = 40;
const GIRTH_STEPS = 14;
const FIN_LENGTH_STEPS = 8;
const FIN_WIDTH_STEPS = 3;

/** Corte do corpo: posição no comprimento, altura, largura e altura do centro. */
type BodySection = readonly [x: number, height: number, width: number, center: number];

export interface Fin {
  root: Point3;
  length: number;
  width: number;
  /** Para onde a nadadeira cresce, em (y, z). */
  direction: readonly [y: number, z: number];
  sweep: number;
  thickness: number;
  /** Eixo da espessura: 1 para nadadeiras deitadas, 2 para as em pé. */
  thicknessAxis: 1 | 2;
}

export interface AnimalShape {
  /** Corpo de comprimento 1, com o focinho em x = 0,5. */
  body: readonly BodySection[];
  fins: readonly Fin[];
  getColor: (point: Point3, isFin: boolean) => Rgb;
}

function readProfile(body: readonly BodySection[], x: number, field: 1 | 2 | 3): number {
  const end = body.findIndex((section, i) => i > 0 && x <= section[0]);
  if (end < 0) return body[body.length - 1][field];
  const start = body[end - 1];
  const progress = smoothStep((x - start[0]) / (body[end][0] - start[0]));
  return lerp(start[field], body[end][field], progress);
}

function getBodyPoint(body: readonly BodySection[], along: number, around: number): Point3 {
  const x = lerp(body[0][0], body[body.length - 1][0], along);
  const angle = around * 2 * Math.PI;
  return [
    x,
    Math.sin(angle) * readProfile(body, x, 1) + readProfile(body, x, 3),
    Math.cos(angle) * readProfile(body, x, 2),
  ];
}

function getFinPoint(fin: Fin, face: number, along: number, across: number): Point3 {
  const { root, length, width, direction, sweep, thickness, thicknessAxis } = fin;
  const point: [number, number, number] = [
    root[0] - width * across * (1 - along) - sweep * along * along - across * 0.12 * width * along,
    root[1] + direction[0] * length * along,
    root[2] + direction[1] * length * along,
  ];
  const isEdge = across <= 0.02 || across >= 0.98;
  if (!isEdge) point[thicknessAxis] += face * thickness * (1 - along);
  return point;
}

/** Soma as normais dos vértices que ocupam o mesmo ponto, para o corpo parecer liso. */
function smoothNormals(geometry: BufferGeometry): void {
  geometry.computeVertexNormals();
  const { position, normal } = geometry.attributes as Record<string, BufferAttribute>;
  const getKey = (i: number) =>
    [position.getX(i), position.getY(i), position.getZ(i)].map((v) => v.toFixed(4)).join();

  const sums = new Map<string, [number, number, number]>();
  for (let i = 0; i < position.count; i++) {
    const sum = sums.get(getKey(i)) ?? [0, 0, 0];
    sum[0] += normal.getX(i);
    sum[1] += normal.getY(i);
    sum[2] += normal.getZ(i);
    sums.set(getKey(i), sum);
  }
  for (let i = 0; i < position.count; i++) {
    const [x, y, z] = sums.get(getKey(i))!;
    const length = Math.hypot(x, y, z) || 1;
    normal.setXYZ(i, x / length, y / length, z / length);
  }
}

export function createAnimalGeometry({ body, fins, getColor }: AnimalShape): BufferGeometry {
  const positions: number[] = [];
  const colors: number[] = [];
  const addQuad = (a: Point3, b: Point3, c: Point3, d: Point3, isFin: boolean) => {
    for (const point of [a, b, c, a, c, d]) {
      positions.push(...point);
      colors.push(...getColor(point, isFin));
    }
  };

  for (let i = 0; i < LENGTH_STEPS; i++) {
    for (let j = 0; j < GIRTH_STEPS; j++) {
      const at = (along: number, around: number) =>
        getBodyPoint(body, along / LENGTH_STEPS, around / GIRTH_STEPS);
      addQuad(at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), false);
    }
  }
  for (const fin of fins) {
    for (const face of [1, -1]) {
      const at = (along: number, across: number) =>
        getFinPoint(fin, face, along / FIN_LENGTH_STEPS, across / FIN_WIDTH_STEPS);
      for (let i = 0; i < FIN_LENGTH_STEPS; i++) {
        for (let j = 0; j < FIN_WIDTH_STEPS; j++) {
          addQuad(at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), true);
        }
      }
    }
  }

  const geometry = createGeometry({ position: [positions, 3], aColor: [colors, 3] });
  smoothNormals(geometry);
  return geometry;
}
