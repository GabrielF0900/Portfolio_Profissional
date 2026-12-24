import {
  CatmullRomCurve3,
  DataTexture,
  FloatType,
  RGBAFormat,
  type Curve,
  type Vector3,
} from "three";
import { toGlobePosition } from "@/shared/three/geographic-coordinates";
import { routeEnd, stationPositions, toWorldPosition } from "../route-layout";

const SALVADOR = { latitude: -12.97, longitude: -38.5 };
const ROUTE_EXIT = { latitude: 30, longitude: -68 };
const DISTANCE_SAMPLES = 600;

/** Por onde o feixe passa em cada estação, para não cruzar as peças nem os textos. */
const stationCrossings = [
  { columns: [-1, 0, 1], height: -0.1, depth: -0.55 },
  { columns: [-1.25, -0.4, 0.4, 1.25], height: 0.08, depth: 0 },
  { columns: [-1, 0, 1], height: -0.3, depth: -0.32 },
  { columns: [-1, 0, 1], height: -0.02, depth: -0.62 },
];

/** Caminho da luz: sai de Salvador, atravessa as estações e segue para o norte. */
export function createRouteCurve(): CatmullRomCurve3 {
  const salvador = toGlobePosition(SALVADOR);
  const climb = salvador.clone().lerp(stationPositions[0], 0.18).normalize();
  const points = [
    salvador.clone().multiplyScalar(1.001),
    climb.multiplyScalar(1.022),
    toWorldPosition(0, -1.35, -0.55, -0.5),
    ...stationCrossings.flatMap(({ columns, height, depth }, index) =>
      columns.map((x) => toWorldPosition(index, x, height, depth)),
    ),
    routeEnd.clone(),
    toGlobePosition(ROUTE_EXIT, 1.02),
  ];
  return new CatmullRomCurve3(points, false, "centripetal");
}

/** Fração do caminho em que cada estação está. */
export function findStationFractions(curve: Curve<Vector3>): number[] {
  const samples = curve.getSpacedPoints(DISTANCE_SAMPLES);
  return stationPositions.map((station) => {
    const distances = samples.map((sample) => sample.distanceTo(station));
    return distances.indexOf(Math.min(...distances)) / DISTANCE_SAMPLES;
  });
}

/** Curva em textura, uma linha para posição, normal e binormal, para a placa de vídeo percorrer. */
export function createCurveTexture(curve: Curve<Vector3>, sampleCount: number): DataTexture {
  const { normals, binormals } = curve.computeFrenetFrames(sampleCount - 1);
  const rows = [curve.getSpacedPoints(sampleCount - 1), normals, binormals];
  const data = new Float32Array(rows.flat().flatMap(({ x, y, z }) => [x, y, z, 0]));
  const texture = new DataTexture(data, sampleCount, rows.length, RGBAFormat, FloatType);
  texture.needsUpdate = true;
  return texture;
}
