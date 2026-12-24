export type SectionId =
  | "inicio"
  | "sobre"
  | "experiencia"
  | "certificacoes"
  | "projetos"
  | "tecnologias"
  | "contato";

export interface JourneySection {
  id: SectionId;
  label: string;
  /** Lugar da viagem em que a seção acontece. */
  setting?: string;
}
