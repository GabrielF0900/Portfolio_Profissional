import { DoubleSide, Mesh, ShaderMaterial } from "three";
import { mergeColoredGeometries, type ColoredPart, type Rgb } from "@/shared/three/merge-colored-geometries";
import type { StationContext } from "@/shared/three/station/station-context";
import { createBox } from "../box-geometry";
import { CORRIDOR_HEIGHT, RACK_SPACING, rackPositions } from "../datacenter-layout";
import { airChunks, ceilingLightChunk, sharedUniforms } from "../shaders/corridor-chunks";
import indoorMetalVertex from "../shaders/indoor-metal.vert.glsl";
import lightArchesFragment from "./shaders/light-arches.frag.glsl";

const BEAM_COLOR: Rgb = [0.1, 0.14, 0.24];
const LIGHT_COLOR: Rgb = [1.25, 1.95, 3];
const HALF_SPAN = 2.24;
const BEAM = 0.13;

function createArchParts(z: number): ColoredPart[] {
  const top = CORRIDOR_HEIGHT - BEAM / 2;
  const parts: ColoredPart[] = [
    { geometry: createBox(HALF_SPAN * 2 + BEAM, BEAM, 0.2, 0, top, z), color: BEAM_COLOR },
    { geometry: createBox(HALF_SPAN * 2 - BEAM, 0.022, 0.05, 0, top - BEAM / 2, z), color: LIGHT_COLOR },
  ];
  for (const side of [-1, 1]) {
    parts.push(
      {
        geometry: createBox(BEAM, CORRIDOR_HEIGHT, 0.2, side * HALF_SPAN, CORRIDOR_HEIGHT / 2, z),
        color: BEAM_COLOR,
      },
      {
        geometry: createBox(0.022, CORRIDOR_HEIGHT - BEAM, 0.05, side * (HALF_SPAN - BEAM / 2), (CORRIDOR_HEIGHT - BEAM) / 2, z),
        color: LIGHT_COLOR,
      },
    );
  }
  return parts;
}

/** Arcos de luz entre um rack e outro, que dão ritmo e profundidade ao corredor. */
export function createLightArches({ uniforms }: StationContext): Mesh {
  const positions = [
    rackPositions[0] + RACK_SPACING * 1.5,
    ...rackPositions.map((z) => z + RACK_SPACING / 2),
    rackPositions[rackPositions.length - 1] - RACK_SPACING / 2,
  ];
  return new Mesh(
    mergeColoredGeometries(positions.flatMap(createArchParts)),
    new ShaderMaterial({
      uniforms,
      side: DoubleSide,
      vertexShader: indoorMetalVertex,
      fragmentShader: sharedUniforms + airChunks + ceilingLightChunk + lightArchesFragment,
    }),
  );
}
