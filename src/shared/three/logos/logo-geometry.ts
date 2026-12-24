import { ExtrudeGeometry, type BufferGeometry } from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { mergeColoredGeometries, type ColoredPart, type Rgb } from "../merge-colored-geometries";

/** Desenho de uma marca em formato SVG, com o lado do quadro em que foi feito. */
export interface LogoOutline {
  size: number;
  path: string;
}

/** Cor de cada parte da marca: pela ordem do traço ou pela altura, de 0 a 1. */
export type LogoColor = Rgb | ((shapeIndex: number, height: number) => Rgb);

/** Tamanho da peça pronta, no maior lado. */
export const SYMBOL_SIZE = 0.27;
const THICKNESS = 0.03;

export function createLogoGeometry(
  { size, path }: LogoOutline,
  color: LogoColor,
  isCompact: boolean,
): BufferGeometry {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg"><path d="${path}"/></svg>`;
  const shapes = new SVGLoader().parse(svg).paths.flatMap((shapePath) => shapePath.toShapes());
  const parts = shapes.map<ColoredPart>((shape, index) => ({
    geometry: new ExtrudeGeometry(shape, {
      depth: THICKNESS,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: size / 1500,
      bevelSegments: 2,
      curveSegments: isCompact ? 4 : 8,
    }),
    color: typeof color === "function" ? (_x, y) => color(index, y / size) : color,
  }));
  return fitToSymbolSize(mergeColoredGeometries(parts));
}

/** No SVG o eixo vertical cresce para baixo, então a peça é virada. */
function fitToSymbolSize(geometry: BufferGeometry): BufferGeometry {
  geometry.center();
  geometry.computeBoundingBox();
  const { min, max } = geometry.boundingBox!;
  const scale = SYMBOL_SIZE / Math.max(max.x - min.x, max.y - min.y);
  return geometry.scale(scale, -scale, 1);
}
