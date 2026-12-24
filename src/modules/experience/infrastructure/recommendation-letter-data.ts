import type { RecommendationLetter } from "../domain/recommendation-letter";

/** Nesta cópia, o e-mail e o telefone de quem assina estão cobertos. */
export const recommendationLetterData: RecommendationLetter = {
  id: "recommendation-letter",
  title: "Carta de recomendação",
  institution: "Colégio Estadual Antônio Balbino",
  dateLabel: "17 de setembro de 2026",
  quote:
    "“Destaco sua postura proativa, sua responsabilidade com as atividades assumidas, sua disposição para aprender e sua capacidade de aplicar conhecimentos técnicos na construção de soluções voltadas a problemas concretos.”",
  notes: [
    "Assinada por Anderson Jesus da Conceição, vice-diretor escolar.",
    "Papel timbrado do Governo do Estado da Bahia, Secretaria da Educação.",
    "Referente ao projeto de extensão que criou a plataforma Rumo.",
  ],
  firstPage: {
    src: "/images/experience/recommendation-letter.webp",
    alt: "Primeira página da carta de recomendação, com o selo do Governo do Estado da Bahia",
    width: 760,
    height: 1043,
  },
  document: {
    url: "/documents/carta-de-recomendacao.pdf",
    fileName: "Carta-de-Recomendacao-Gabriel-Falcao.pdf",
  },
};
