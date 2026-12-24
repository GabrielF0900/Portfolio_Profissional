import type { JourneySection } from "../domain/journey-section";

export const journeySectionsData: readonly JourneySection[] = [
  { id: "inicio", label: "Início", hasScene: true },
  { id: "sobre", label: "Sobre", setting: "chegada a Salvador", hasScene: true },
  { id: "experiencia", label: "Experiência", setting: "rotas de luz", hasScene: false },
  { id: "certificacoes", label: "Certificações", setting: "satélites em órbita", hasScene: false },
  { id: "projetos", label: "Projetos", setting: "arquiteturas em funcionamento", hasScene: false },
  { id: "tecnologias", label: "Tecnologias e Skills", setting: "datacenter", hasScene: false },
  { id: "contato", label: "Contato", setting: "de volta ao espaço", hasScene: false },
];
