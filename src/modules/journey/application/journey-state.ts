import type { NameOriginStep } from "@/modules/guide";
import type { SectionId } from "../domain/journey-section";

/** Seções que acontecem em volta do planeta, na ordem da viagem. */
export const orbitalPhases = ["experience", "certifications", "projects", "contact"] as const;

export type OrbitalPhase = (typeof orbitalPhases)[number];

export type JourneyPhase =
  | "loading"
  | "forming"
  | "welcome"
  | "introduction"
  | "exploring"
  | "salvador"
  | "about"
  | "sao-paulo"
  | "technologies"
  | "fiber-flight"
  | OrbitalPhase;

export function isOrbitalPhase(phase: JourneyPhase): phase is OrbitalPhase {
  return (orbitalPhases as readonly JourneyPhase[]).includes(phase);
}

/** Fases da ida até a superfície, das seções que acontecem nela e da volta pela fibra óptica. */
const surfacePhases: readonly JourneyPhase[] = [
  "salvador",
  "about",
  "sao-paulo",
  "technologies",
  "fiber-flight",
];

/** Fases em que a Nimba fica no canto da tela, sem conduzir a cena sozinha. */
export function hasNimbaInCorner(phase: JourneyPhase): boolean {
  return isOrbitalPhase(phase) || surfacePhases.includes(phase) || phase === "exploring";
}

export type JourneyPanel =
  | "loading"
  | "welcome"
  | "tour-choice"
  | "exploring"
  | "section-stop";

/** Projeto ou documento aberto por cima da cena. */
export interface OpenDetail {
  id: string;
  /** Ponto da tela de onde o painel sai, em porcentagem. */
  origin: { x: number; y: number };
  /** Detalhe que levou a este, para onde a pessoa pode voltar. */
  openedFrom?: string;
}

/** O que a interface precisa saber da viagem. */
export interface JourneyState {
  phase: JourneyPhase;
  /** Painel em cena, ou null durante os voos. */
  panel: JourneyPanel | null;
  loadingPercentage: number;
  isReady: boolean;
  hasDeparted: boolean;
  isHeaderVisible: boolean;
  isMenuOpen: boolean;
  isNimbaEnabled: boolean;
  isSoundEnabled: boolean;
  canSkipIntroduction: boolean;
  canSkipArrival: boolean;
  canSkipLaunch: boolean;
  nameOriginStep: NameOriginStep | null;
  moonPhaseIndex: number;
  /** Parada da seção em visita, ou null fora das seções. */
  stopIndex: number | null;
  openDetail: OpenDetail | null;
  /** Detalhe que a cena mostra por conta própria, ou null. */
  displayedDetail: string | null;
  /** Seção aberta na versão em texto, ou null quando a viagem está em cena. */
  textVersionSection: SectionId | null;
  loadingError: string | null;
}

export const initialJourneyState: JourneyState = {
  phase: "loading",
  panel: "loading",
  loadingPercentage: 0,
  isReady: false,
  hasDeparted: false,
  isHeaderVisible: false,
  isMenuOpen: false,
  isNimbaEnabled: true,
  isSoundEnabled: true,
  canSkipIntroduction: false,
  canSkipArrival: false,
  canSkipLaunch: false,
  nameOriginStep: null,
  moonPhaseIndex: 1,
  stopIndex: null,
  openDetail: null,
  displayedDetail: null,
  textVersionSection: null,
  loadingError: null,
};
