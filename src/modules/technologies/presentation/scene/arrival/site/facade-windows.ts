import { Group, Mesh, PlaneGeometry, ShaderMaterial } from "three";
import type { StationContext } from "@/shared/three/station/station-context";
import { duskChunks } from "../shaders/dusk-chunks";
import facadeWindowFragment from "../shaders/facade-window.frag.glsl";
import groundVertex from "../shaders/ground.vert.glsl";
import { BUILDING } from "./building-parts";

const HEIGHT = 4.2;
const GLASS_Z = 13.86;

/** Vidros dos dois lados da entrada, com os servidores acesos lá dentro. */
export function createFacadeWindows({ uniforms }: StationContext): Group {
  const { halfWidth, halfEntrance } = BUILDING;
  const width = halfWidth - halfEntrance - 3;
  const material = new ShaderMaterial({
    uniforms,
    vertexShader: groundVertex,
    fragmentShader: duskChunks + facadeWindowFragment,
  });
  const windows = new Group();
  for (const side of [-1, 1]) {
    const x = side * (halfEntrance + 1.8 + width / 2);
    windows.add(new Mesh(new PlaneGeometry(width, HEIGHT).translate(x, 3.1, GLASS_Z), material));
  }
  return windows;
}
