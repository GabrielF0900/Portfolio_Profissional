import { AdditiveBlending, DoubleSide } from "three";

/** Luz que se soma ao fundo, sem bloquear o que está atrás. */
export const additiveMaterialOptions = {
  transparent: true,
  depthWrite: false,
  blending: AdditiveBlending,
  side: DoubleSide,
} as const;
