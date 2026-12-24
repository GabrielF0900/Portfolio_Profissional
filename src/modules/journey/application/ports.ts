import type { CameraPoseId } from "../domain/camera-pose";

/** O que a condução da viagem pede da câmera, sem conhecer o Three.js. */
export interface JourneyCamera {
  flyTo: (pose: CameraPoseId, seconds: number) => void;
}

export interface JourneySound {
  start: () => void;
  setEnabled: (isEnabled: boolean) => void;
  preloadRecordings: (urlsById: Readonly<Record<string, string>>) => Promise<void>;
  playTap: () => void;
  playTravel: () => void;
  playGuideArrival: () => void;
}

/** Fenômenos do céu que a pessoa ou a Nimba podem disparar. */
export interface JourneySky {
  triggerSolarEruption: () => void;
  chooseMoonPhase: (index: number) => void;
}
