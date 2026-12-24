import type { Vector3 } from "three";
import type { LightPathUniforms } from "./light-path-textures";

/** Tempo que um corpo leva da entrada em cena até o horizonte de eventos. */
export const CAPTURE_SECONDS = 15;

/** Valores que o disco, a estrela e as rochas leem no mesmo quadro. */
export interface SharedUniforms extends LightPathUniforms {
  /** Posição de quem observa, em raios do horizonte. */
  uEye: { value: Vector3 };
  uCaptureSeconds: { value: number };
  uPresence: { value: number };
}
