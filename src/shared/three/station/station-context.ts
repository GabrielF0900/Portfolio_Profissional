import type { IUniform, Texture, Vector3 } from "three";

/** O que toda estação em órbita recebe da cena. */
export interface StationContext {
  uniforms: {
    uTime: IUniform<number>;
    uNoise: IUniform<Texture | null>;
    uCameraPosition: IUniform<Vector3>;
  };
  /** Tamanho dos pontos de luz em relação à altura da tela. */
  pixelScale: IUniform<number>;
  isCompact: boolean;
  fontFamily: string;
}
