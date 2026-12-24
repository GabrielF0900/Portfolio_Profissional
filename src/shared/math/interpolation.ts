export function clamp(value: number, minimum = 0, maximum = 1): number {
  return Math.min(maximum, Math.max(minimum, value));
}

export function lerp(start: number, end: number, progress: number): number {
  return start + (end - start) * progress;
}

export function smoothStep(progress: number): number {
  const t = clamp(progress);
  return t * t * (3 - 2 * t);
}

/** Igual ao smoothStep, com partida e chegada ainda mais suaves. */
export function smootherStep(progress: number): number {
  const t = clamp(progress);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

/** Fração do caminho até o alvo neste quadro, sem nunca passar dele. */
export function easeFactor(deltaSeconds: number, speed: number): number {
  return Math.min(1, deltaSeconds * speed);
}
