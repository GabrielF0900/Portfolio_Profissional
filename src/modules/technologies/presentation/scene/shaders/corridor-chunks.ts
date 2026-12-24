import ceilingLightChunk from "./ceiling-light.chunk.glsl";
import corridorAirChunk from "./corridor-air.chunk.glsl";
import randomChunk from "./random.chunk.glsl";
import serverFaceChunk from "./server-face.chunk.glsl";
import toneMapChunk from "./tone-map.chunk.glsl";

/** O ar e o tom final são os mesmos em tudo o que está dentro do prédio. */
export const airChunks = corridorAirChunk + toneMapChunk;
/** Uniforms que as funções de luz e de servidores leem. */
const sharedUniforms = "uniform float uTime;\nuniform vec3 uCameraPosition;\n";
export const serverChunks = sharedUniforms + randomChunk + serverFaceChunk + airChunks;
export { ceilingLightChunk, randomChunk, sharedUniforms, toneMapChunk };
