import skyColorChunk from "./sky-color.chunk.glsl";
import toneMapChunk from "./tone-map.chunk.glsl";
import valueNoiseChunk from "./value-noise.chunk.glsl";

/** A cor do céu ilumina o mar, os barcos e os animais, e o tom final é o mesmo em todos. */
export const lightingChunks = valueNoiseChunk + skyColorChunk + toneMapChunk;
export { valueNoiseChunk };
