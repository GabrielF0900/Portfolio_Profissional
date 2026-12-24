import type { Object3D } from "three";
import { clamp, smootherStep } from "@/shared/math/interpolation";

/** Escala mínima: com zero, a matriz da peça não pode ser invertida. */
const HIDDEN_SCALE = 0.001;

export function setScale(object: Object3D, scale: number): void {
  object.scale.setScalar(Math.max(HIDDEN_SCALE, scale));
}

/** Avanço suave de 0 a 1 em um trecho do ciclo. */
export function rampBetween(progress: number, start: number, end: number): number {
  return smootherStep(clamp((progress - start) / (end - start)));
}

/** Aparece no começo e some no fim do ciclo, com a rapidez pedida em cada ponta. */
export function fadeAtEnds(progress: number, entrySpeed: number, exitSpeed = entrySpeed): number {
  return clamp(progress * entrySpeed) * clamp((1 - progress) * exitSpeed);
}

/** Posição no ciclo, de 0 a 1. */
export function getCycleProgress(time: number, cyclesPerSecond: number, offset = 0): number {
  return (time * cyclesPerSecond + offset) % 1;
}

/** Valor que persegue um alvo, no mesmo ritmo em qualquer taxa de quadros. */
export class EasedValue {
  constructor(
    private readonly speed: number,
    public value = 0,
  ) {}

  follow(target: number, deltaSeconds: number): number {
    this.value += (target - this.value) * (1 - Math.exp(-deltaSeconds * this.speed));
    return this.value;
  }
}
