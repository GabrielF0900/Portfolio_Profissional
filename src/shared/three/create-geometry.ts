import { BufferGeometry, Float32BufferAttribute } from "three";

type AttributeSource = readonly [values: number[], itemSize: number];

/** Geometria a partir de listas de números, uma por atributo do shader. */
export function createGeometry(attributes: Readonly<Record<string, AttributeSource>>): BufferGeometry {
  const geometry = new BufferGeometry();
  for (const [name, [values, itemSize]] of Object.entries(attributes)) {
    geometry.setAttribute(name, new Float32BufferAttribute(values, itemSize));
  }
  return geometry;
}

/** Triângulos soltos, com as faces iluminadas uma a uma. */
export function createFacetedGeometry(positions: number[]): BufferGeometry {
  const geometry = createGeometry({ position: [positions, 3] });
  geometry.computeVertexNormals();
  return geometry;
}
