import {
  BoxGeometry,
  DoubleSide,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  ShaderMaterial,
} from "three";
import type { StationContext } from "@/shared/three/station/station-context";
import { CORRIDOR_END_Z, RACK, rackPositions, SERVER_ROW_X } from "../datacenter-layout";
import { ceilingLightChunk, serverChunks } from "../shaders/corridor-chunks";
import serverRowsFragment from "./shaders/server-rows.frag.glsl";
import serverRowsVertex from "./shaders/server-rows.vert.glsl";

const CABINET = { width: 0.86, height: 2.32, depth: 0.9 };
const CABINET_SPACING = 0.94;
const FIRST_CABINET_Z = 6.2;
/** Folga entre os armários comuns e um rack em destaque. */
const RACK_CLEARANCE = 0.42;

/** Dois lados do corredor. O direito deixa os vãos de onde saem os racks em destaque. */
function placeCabinets(): Matrix4[] {
  const cabinets: Matrix4[] = [];
  for (let z = FIRST_CABINET_Z; z > CORRIDOR_END_Z + 0.2; z -= CABINET_SPACING) {
    const isInFrontOfRack = rackPositions.some(
      (rackZ) => Math.abs(z - rackZ) < RACK.width / 2 + RACK_CLEARANCE,
    );
    cabinets.push(new Matrix4().makeTranslation(-SERVER_ROW_X, 0, z));
    if (!isInFrontOfRack) cabinets.push(new Matrix4().makeTranslation(SERVER_ROW_X, 0, z));
  }
  return cabinets;
}

/** As duas fileiras de armários de servidores. */
export function createServerRows({ uniforms }: StationContext): InstancedMesh {
  const cabinets = placeCabinets();
  const { width, height, depth } = CABINET;
  const geometry = new BoxGeometry(width, height, depth).translate(0, height / 2, 0);
  const seeds = Float32Array.from(cabinets, (_, index) => (index * 7.31) % 53);
  geometry.setAttribute("aSeed", new InstancedBufferAttribute(seeds, 1));
  const rows = new InstancedMesh(
    geometry,
    new ShaderMaterial({
      uniforms,
      side: DoubleSide,
      vertexShader: serverRowsVertex,
      fragmentShader: serverChunks + ceilingLightChunk + serverRowsFragment,
    }),
    cabinets.length,
  );
  cabinets.forEach((cabinet, index) => rows.setMatrixAt(index, cabinet));
  return rows;
}
