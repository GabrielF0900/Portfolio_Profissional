import type { PerspectiveCamera } from "three";

export interface Viewport {
  width: number;
  height: number;
  aspect: number;
  /** Tela em pé, como a de um celular. */
  isNarrow: boolean;
}

export interface DeviceProfile {
  /** Tela pequena: menos partículas e texturas menores. */
  isCompact: boolean;
  prefersReducedMotion: boolean;
}

/** O que cada elemento da cena precisa saber para desenhar um quadro. */
export interface FrameContext {
  deltaSeconds: number;
  camera: PerspectiveCamera;
  viewport: Viewport;
  /** Tamanho dos pontos de luz em relação à altura real da tela. */
  pixelScale: number;
  prefersReducedMotion: boolean;
}
