export type CameraPoseId =
  | "name"
  | "welcome"
  | "introduction"
  | "exploring"
  | "salvador"
  | "descent"
  | "ascent"
  | "routes"
  | "sao-paulo"
  | "sao-paulo-descent"
  | "sao-paulo-ascent";

/** Enquadramento do planeta. Ângulos em graus e distâncias em raios da Terra. */
export interface CameraPose {
  latitude: number;
  longitude: number;
  distance: number;
  /** Inclinação para cima, na direção do horizonte. */
  tilt: number;
  /** Deslocamento do centro da imagem, em fração da tela. */
  offsetX: number;
  offsetY: number;
  /** Posição de Andrômeda na tela. */
  skyX: number;
  skyY: number;
  /** Posição do Sol em relação à câmera. */
  sunLongitude: number;
  sunLatitude: number;
}

export interface ResponsiveCameraPose {
  wide: CameraPose;
  narrow: CameraPose;
}
