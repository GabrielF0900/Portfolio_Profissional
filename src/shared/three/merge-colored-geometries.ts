import type { BufferGeometry } from "three";
import { createGeometry } from "@/shared/three/create-geometry";

/** Vermelho, verde e azul. Acima de 1, a peça tem luz própria. */
export type Rgb = readonly [number, number, number];
type ColorByPosition = (x: number, y: number, z: number) => Rgb;

export interface ColoredPart {
  geometry: BufferGeometry;
  color: Rgb | ColorByPosition;
}

/** Junta peças simples em uma só malha, com a cor guardada em cada vértice. */
export function mergeColoredGeometries(parts: readonly ColoredPart[]): BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  for (const { geometry, color } of parts) {
    const { position, normal } = geometry.attributes;
    const firstVertex = positions.length / 3;
    for (let i = 0; i < position.count; i++) {
      const point = [position.getX(i), position.getY(i), position.getZ(i)] as const;
      positions.push(...point);
      normals.push(normal.getX(i), normal.getY(i), normal.getZ(i));
      colors.push(...(typeof color === "function" ? color(...point) : color));
    }
    const vertexCount = geometry.index?.count ?? position.count;
    for (let i = 0; i < vertexCount; i++) {
      indices.push(firstVertex + (geometry.index?.getX(i) ?? i));
    }
  }

  const merged = createGeometry({
    position: [positions, 3],
    normal: [normals, 3],
    aColor: [colors, 3],
  });
  merged.setIndex(indices);
  return merged;
}
