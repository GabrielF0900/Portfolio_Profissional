import type { SoundLevels } from "@/shared/audio/sound-levels";
import type { CameraPoseId } from "../domain/camera-pose";
import type { JourneyPlace } from "./SurfaceTravel";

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
  setLevels: (levels: SoundLevels) => void;
  preloadRecordings: (urlsById: Readonly<Record<string, string>>) => Promise<void>;
  loadSeaRecording: (url: string) => Promise<void>;
  /** Troca o som de fundo pelo do lugar em cena. */
  setAmbience: (place: JourneyPlace) => void;
  playTap: () => void;
  playTravel: () => void;
  playGuideArrival: () => void;
  /** Sopro de luz da viagem pela fibra óptica. */
  playFiberFlight: () => void;
}

/** Fenômenos do céu que a pessoa ou a Nimba podem disparar. */
export interface JourneySky {
  triggerSolarEruption: () => void;
  chooseMoonPhase: (index: number) => void;
  /** Uma estrela se aproxima do buraco negro. */
  launchStar: () => void;
}

/** Cenário de uma seção, com um enquadramento para cada parada. */
export interface SectionStage<StopId extends string> {
  enter: (stop: StopId, seconds: number) => void;
  showStop: (stop: StopId, seconds: number) => void;
  depart: (seconds: number) => void;
}

/** Datacenter, com a chegada pela cidade antes da primeira parada. */
export interface DatacenterStage<StopId extends string> extends SectionStage<StopId> {
  /** A cidade só é preparada depois da abertura, para não pesar no carregamento. */
  readonly isArrivalReady: boolean;
  arrive: (seconds: number) => void;
  skipArrival: () => void;
  /** Sai pelo núcleo, pela fibra óptica e pelo facho de luz sobre a cidade. */
  launch: (seconds: number) => void;
}

/** Seção em volta do planeta, que pode passar a câmera direto para a seguinte. */
export interface OrbitalStage<StopId extends string> extends SectionStage<StopId> {
  /** Apaga a cena e segura a câmera até a próxima seção assumir. */
  handOver: () => void;
}

/** Seção Contato, que recebe a luz que saiu do datacenter. */
export interface ContactStage<StopId extends string> extends OrbitalStage<StopId> {
  lightLaunchTrail: () => void;
}
