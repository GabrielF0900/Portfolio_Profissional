import type { SectionId } from "./journey-section";

export interface SectionTourStop<StopId extends string, Narration extends string> {
  id: StopId;
  label: string;
  narration: Narration;
  /** Segundos entre o fim da fala e a próxima parada, na visita guiada. */
  pauseAfterNarration: number;
  /** Tempo próprio da parada, quando ela não segue o ritmo da seção. */
  pacing?: StopPacing;
}

/** Segundos de voo e de espera até o texto e a fala aparecerem. */
export interface StopPacing {
  flight: number;
  panel: number;
  narration: number;
}

/** Visita a uma seção: as paradas, na ordem, e o que a Nimba diz em cada uma. */
export interface SectionTour<StopId extends string = string, Narration extends string = string> {
  sectionId: SectionId;
  title: string;
  stops: readonly SectionTourStop<StopId, Narration>[];
  pacing: { arrival: StopPacing; betweenStops: StopPacing };
  /** Seção que vem depois da última parada, quando ela já tem cena 3D. */
  nextSection?: SectionId;
}
