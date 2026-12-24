import { clamp } from "@/shared/math/interpolation";

interface FormationStep {
  /** A câmera já chegou perto o bastante para a figura se formar. */
  isForming: boolean;
  /** A câmera ainda está a caminho: a figura espera sem se desfazer. */
  isAwaited: boolean;
  deltaSeconds: number;
  growthSpeed: number;
  shrinkSpeed: number;
}

/** Avança a formação de uma figura do céu, de 0, desfeita, a 1, completa. */
export function advanceFormation(formation: number, step: FormationStep): number {
  const { isForming, isAwaited, deltaSeconds, growthSpeed, shrinkSpeed } = step;
  if (isForming) return clamp(formation + deltaSeconds * growthSpeed);
  return isAwaited ? formation : clamp(formation - deltaSeconds * shrinkSpeed);
}
