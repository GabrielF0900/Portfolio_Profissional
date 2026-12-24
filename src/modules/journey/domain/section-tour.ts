import type { SectionId } from "./journey-section";

export interface SectionTourStop<StopId extends string, Narration extends string> {
  id: StopId;
  label: string;
  narration: Narration;
}

/** Visita a uma seção: as paradas, na ordem, e o que a Nimba diz em cada uma. */
export interface SectionTour<StopId extends string = string, Narration extends string = string> {
  sectionId: SectionId;
  title: string;
  stops: readonly SectionTourStop<StopId, Narration>[];
}
