import type { NameOriginStep } from "@/modules/guide";
import type { SectionId } from "../domain/journey-section";

export type JourneyPhase =
  | "loading"
  | "forming"
  | "welcome"
  | "introduction"
  | "exploring"
  | "salvador"
  | "about"
  | "experience";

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
  nameOriginStep: NameOriginStep | null;
  moonPhaseIndex: number;
  /** Parada da seção em visita, ou null fora das seções. */
  stopIndex: number | null;
  openDetail: OpenDetail | null;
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
  nameOriginStep: null,
  moonPhaseIndex: 1,
  stopIndex: null,
  openDetail: null,
  textVersionSection: null,
  loadingError: null,
};
