export type ProjectScreen = "progress" | "chat" | "mood";

export interface ProjectCardData {
  /** O mesmo identificador do projeto no módulo de projetos. */
  slug: string;
  title: string;
  lines: readonly string[];
  /** Animação que resume o que o sistema faz. */
  screen: ProjectScreen;
}

export const projectCardsData: readonly ProjectCardData[] = [
  {
    slug: "focotcc",
    title: "FocoTCC",
    lines: ["Gestão de trabalhos", "de conclusão de curso"],
    screen: "progress",
  },
  {
    slug: "chamados",
    title: "Chamados",
    lines: ["Atendimento e suporte", "em um só lugar"],
    screen: "chat",
  },
  {
    slug: "mindtrack",
    title: "MindTrack",
    lines: ["Registro de humor", "e bem-estar"],
    screen: "mood",
  },
];
