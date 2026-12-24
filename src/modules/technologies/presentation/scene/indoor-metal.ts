import { DoubleSide, ShaderMaterial, type IUniform } from "three";
import type { StationContext } from "@/shared/three/station/station-context";
import { airChunks, sharedUniforms } from "./shaders/corridor-chunks";
import indoorMetalFragment from "./shaders/indoor-metal.frag.glsl";
import indoorMetalVertex from "./shaders/indoor-metal.vert.glsl";

/** Metal pintado, iluminado pelas lâmpadas do corredor. */
export function createIndoorMetal(
  { uniforms }: StationContext,
  opacity: IUniform<number> = { value: 1 },
): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: { ...uniforms, uOpacity: opacity },
    transparent: true,
    side: DoubleSide,
    vertexShader: indoorMetalVertex,
    fragmentShader: sharedUniforms + airChunks + indoorMetalFragment,
  });
}
