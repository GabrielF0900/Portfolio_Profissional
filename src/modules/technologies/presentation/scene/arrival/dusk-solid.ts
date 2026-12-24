import { ShaderMaterial } from "three";
import type { StationContext } from "@/shared/three/station/station-context";
import { duskChunks, duskLightChunk } from "./shaders/dusk-chunks";
import solidFragment from "./shaders/solid.frag.glsl";
import solidVertex from "./shaders/solid.vert.glsl";
import stillMotion from "./shaders/still.chunk.glsl";

/** Superfície fosca, iluminada pelo fim da tarde. `motion` move cada cópia, quando há várias. */
export function createDuskSolid(
  { uniforms }: StationContext,
  motion: string = stillMotion,
): ShaderMaterial {
  return new ShaderMaterial({
    uniforms,
    vertexShader: `uniform float uTime;\n${motion}${solidVertex}`,
    fragmentShader: duskChunks + duskLightChunk + solidFragment,
  });
}
