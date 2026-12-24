import {
  ClampToEdgeWrapping,
  DataTexture,
  DataUtils,
  HalfFloatType,
  LinearFilter,
  RedFormat,
  type Texture,
} from "three";
import {
  CRITICAL_IMPACT,
  LARGEST_IMPACT,
  LARGEST_SWEEP,
  traceLightPaths,
} from "../domain/light-paths";

const COLUMNS = 512;
const ROWS = 768;

export interface LightPathUniforms {
  uPaths: { value: Texture };
  uDeflection: { value: Texture };
}

/** Os mesmos números do cálculo, para os shaders. */
export const lightPathDefines = {
  CRITICAL_IMPACT: CRITICAL_IMPACT.toFixed(6),
  LARGEST_IMPACT: LARGEST_IMPACT.toFixed(1),
  LARGEST_SWEEP: LARGEST_SWEEP.toFixed(4),
  PATH_COLUMNS: COLUMNS.toFixed(1),
  PATH_ROWS: ROWS.toFixed(1),
};

function toTexture(values: Float32Array, width: number, height: number): DataTexture {
  const texture = new DataTexture(
    Uint16Array.from(values, (value) => DataUtils.toHalfFloat(value)),
    width,
    height,
    RedFormat,
    HalfFloatType,
  );
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  texture.wrapS = ClampToEdgeWrapping;
  texture.wrapT = ClampToEdgeWrapping;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Guarda em textura o caminho de cada raio de luz. Assim, a curva exata custa uma leitura
 * por ponto da tela, em vez de dezenas de passos.
 */
export function createLightPathUniforms(): LightPathUniforms {
  const { proximity, deflection } = traceLightPaths(COLUMNS, ROWS);
  return {
    uPaths: { value: toTexture(proximity, COLUMNS, ROWS) },
    uDeflection: { value: toTexture(deflection, COLUMNS, 1) },
  };
}
