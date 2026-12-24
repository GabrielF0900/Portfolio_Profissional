import type { NameOriginStep } from "@/modules/guide";
import type { SectionId } from "../domain/journey-section";

export type JourneyPhase =
  | "loading"
  | "forming"
  | "welcome"
  | "introduction"
  | "exploring"
  | "salvador"
  | "about";

export type JourneyPanel =
  | "loading"
  | "welcome"
  | "tour-choice"
  | "exploring"
  | "section-stop";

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
  textVersionSection: null,
  loadingError: null,
};
