import { Matrix3 } from "three";

/** O céu gira com a câmera, então a rotação e o brilho são os mesmos em todas as camadas. */
export interface SkyUniforms {
  uSkyRotation: { value: Matrix3 };
  uIntensity: { value: number };
}

export function createSkyUniforms(): SkyUniforms {
  return { uSkyRotation: { value: new Matrix3() }, uIntensity: { value: 0 } };
}
