import { randomChunk, sharedUniforms, toneMapChunk } from "../../shaders/corridor-chunks";
import duskLightChunk from "./dusk-light.chunk.glsl";
import duskSkyChunk from "./dusk-sky.chunk.glsl";

/** Céu, ar e tom final iguais em tudo o que está do lado de fora. */
export const duskChunks = sharedUniforms + randomChunk + duskSkyChunk + toneMapChunk;
export { duskLightChunk };
