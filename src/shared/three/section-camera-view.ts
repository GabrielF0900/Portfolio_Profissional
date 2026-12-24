import type { Quaternion, Vector3 } from "three";

/** Enquadramento pedido por uma seção que acontece em volta do planeta. */
export interface SectionCameraView {
  readonly position: Vector3;
  readonly quaternion: Quaternion;
  /** Deslocamento do centro da imagem, em fração da tela. */
  readonly offset: Readonly<{ x: number; y: number }>;
  /** Posição de Andrômeda na tela. */
  readonly sky: Readonly<{ x: number; y: number }>;
  /** Longitude do Sol, em graus, que mantém a cena na luz certa. */
  readonly sunLongitude: number;
  readonly sunLatitude: number;
  /** De 0, câmera do planeta, a 1, câmera da seção. */
  readonly presence: number;
}
