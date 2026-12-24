import { Vector3, type Texture } from "three";

/** Valores que todos os elementos do espaço leem no mesmo quadro. */
export interface SpaceUniforms {
  uTime: { value: number };
  uSunDirection: { value: Vector3 };
  uCameraPosition: { value: Vector3 };
  /** De 0, planeta invisível, a 1. */
  uVisibility: { value: number };
  /** Deslocamento vertical do centro da imagem. */
  uVerticalShift: { value: number };
  /** De 0, vista do espaço, a 1, perto das nuvens. */
  uProximity: { value: number };
  /** Reforço das auroras quando o plasma chega. */
  uAuroraBoost: { value: number };
  uNoise: { value: Texture | null };
}

export function createSpaceUniforms(): SpaceUniforms {
  return {
    uTime: { value: 0 },
    uSunDirection: { value: new Vector3(1, 0, 0) },
    uCameraPosition: { value: new Vector3() },
    uVisibility: { value: 0 },
    uVerticalShift: { value: 0 },
    uProximity: { value: 0 },
    uAuroraBoost: { value: 0 },
    uNoise: { value: null },
  };
}
