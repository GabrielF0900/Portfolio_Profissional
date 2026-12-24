import type { CameraPoseId } from "../domain/camera-pose";

/** O que a condução da viagem pede da câmera, sem conhecer o Three.js. */
export interface JourneyCamera {
  flyTo: (pose: CameraPoseId, seconds: number) => void;
  /** Troca de enquadramento sem voo, escondida pelas nuvens. */
  jumpTo: (pose: CameraPoseId) => void;
  /** Perto do chão, os voos de volta ao espaço levam mais tempo. */
  readonly isNearSurface: boolean;
}

export interface JourneySound {
  start: () => void;
  setEnabled: (isEnabled: boolean) => void;
  preloadRecordings: (urlsById: Readonly<Record<string, string>>) => Promise<void>;
  loadSeaRecording: (url: string) => Promise<void>;
  setAtSea: (isAtSea: boolean) => void;
  playTap: () => void;
  playTravel: () => void;
  playGuideArrival: () => void;
}

/** Fenômenos do céu que a pessoa ou a Nimba podem disparar. */
export interface JourneySky {
  triggerSolarEruption: () => void;
  chooseMoonPhase: (index: number) => void;
}

/** Cenário de uma seção, com um enquadramento para cada parada. */
export interface SectionStage<StopId extends string> {
  enter: (stop: StopId, seconds: number) => void;
  showStop: (stop: StopId, seconds: number) => void;
  depart: (seconds: number) => void;
}

/** Seção em volta do planeta, que pode passar a câmera direto para a seguinte. */
export interface OrbitalStage<StopId extends string> extends SectionStage<StopId> {
  /** Apaga a cena e segura a câmera até a próxima seção assumir. */
  handOver: () => void;
}
