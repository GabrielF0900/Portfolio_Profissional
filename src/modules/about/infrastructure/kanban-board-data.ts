export type KanbanCardIcon =
  | "checklist"
  | "layers"
  | "code"
  | "review"
  | "flask"
  | "rocket"
  | "book";

/** Quadro que ilustra a cultura ágil. As etapas são as de um projeto de software comum. */
export const kanbanBoardData: {
  columns: readonly { title: string; color: string }[];
  cards: readonly { title: string; icon: KanbanCardIcon; color: string }[];
} = {
  columns: [
    { title: "A fazer", color: "#6cc4ff" },
    { title: "Em progresso", color: "#ffb45e" },
    { title: "Feito", color: "#52efab" },
  ],
  cards: [
    { title: "Requisitos", icon: "checklist", color: "#4cc9ff" },
    { title: "Arquitetura", icon: "layers", color: "#ffa552" },
    { title: "Código", icon: "code", color: "#a985ff" },
    { title: "Revisão", icon: "review", color: "#4fe9b4" },
    { title: "Testes", icon: "flask", color: "#ff7fb6" },
    { title: "Deploy", icon: "rocket", color: "#5aa8ff" },
    { title: "Documentação", icon: "book", color: "#ffd25e" },
  ],
};
