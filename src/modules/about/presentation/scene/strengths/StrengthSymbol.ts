import type { Group, IUniform } from "three";
import type { FrameContext } from "@/shared/three/frame-context";

export interface SymbolFrame extends FrameContext {
  time: number;
  /** De 0, desfeito, a 1, completo. */
  formation: number;
  /** Posição do ponteiro na tela, de -1 a 1. */
  pointer: { x: number; y: number };
}

/** Figura desenhada no céu para cada diferencial. */
export interface StrengthSymbol {
  readonly object: Group;
  /** Tamanho da figura na cena. */
  readonly scale: number;
  update: (frame: SymbolFrame) => void;
}

export interface SymbolOptions {
  time: IUniform<number>;
  pixelScale: IUniform<number>;
  isCompact: boolean;
  fontFamily: string;
}
