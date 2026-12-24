import {
  CurvePath,
  LineCurve3,
  SphereGeometry,
  TubeGeometry,
  Vector3,
  type BufferGeometry,
  type Vector2,
} from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { mergeColoredGeometries, type ColoredPart, type Rgb } from "@/shared/three/merge-colored-geometries";
import { lineIconsData, type LineIconName } from "./line-icons-data";

/** Lado do desenho sem as margens, e o centro do quadro de 24 por 24. */
const DRAWN_SIZE = 22;
const FRAME_CENTER = 12;
/** Pontos mais próximos que isto viram um só. */
const SMALLEST_STEP = 0.02;

interface LineIconOptions {
  color: Rgb;
  size: number;
  thickness: number;
  isCompact: boolean;
}

function removeRepeatedPoints(points: readonly Vector2[]): Vector2[] {
  return points.filter(
    (point, index) => index === 0 || point.distanceTo(points[index - 1]) > SMALLEST_STEP,
  );
}

/** Ícone feito de tubos com pontas redondas. */
export function createLineIconGeometry(name: LineIconName, options: LineIconOptions): BufferGeometry {
  const { color, size, thickness, isCompact } = options;
  const scale = size / DRAWN_SIZE;
  const toScene = ({ x, y }: Vector2) =>
    new Vector3((x - FRAME_CENTER) * scale, -(y - FRAME_CENTER) * scale, 0);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg">${lineIconsData[name]}</svg>`;
  const strokes = new SVGLoader().parse(svg).paths.flatMap(({ subPaths }) => subPaths);
  const parts = strokes.flatMap<ColoredPart>((stroke) => {
    const points = removeRepeatedPoints(stroke.getPoints(isCompact ? 6 : 12)).map(toScene);
    if (points.length < 2) return [];
    const path = new CurvePath<Vector3>();
    points.slice(1).forEach((point, index) => path.add(new LineCurve3(points[index], point)));
    const caps = [points[0], points[points.length - 1]].map((point) => ({
      geometry: new SphereGeometry(thickness, 10, 8).translate(point.x, point.y, point.z),
      color,
    }));
    return [
      { geometry: new TubeGeometry(path, Math.max(3, points.length * 2), thickness, 8), color },
      ...caps,
    ];
  });
  return mergeColoredGeometries(parts);
}
