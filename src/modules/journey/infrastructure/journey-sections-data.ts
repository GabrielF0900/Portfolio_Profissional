import type { JourneySection } from "../domain/journey-section";

export const journeySectionsData: readonly JourneySection[] = [
  { id: "inicio", label: "Início" },
  { id: "sobre", label: "Sobre", setting: "chegada a Salvador" },
  { id: "experiencia", label: "Experiência", setting: "rotas de luz" },
  { id: "certificacoes", label: "Certificações", setting: "satélites em órbita" },
  { id: "projetos", label: "Projetos", setting: "arquiteturas em funcionamento" },
  { id: "tecnologias", label: "Tecnologias e Skills", setting: "datacenter" },
  { id: "contato", label: "Contato", setting: "de volta ao espaço" },
];
