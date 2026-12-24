export interface Experience {
  organization: string;
  role: string;
  periodLabel: string;
  /** Nome da equipe nos projetos, quando a experiência tem projetos próprios. */
  projectTeamName?: string;
  paragraphs: string[];
  responsibilities: string[];
  achievements: string[];
  technologies: string[];
  websiteUrl?: string;
  /** A carta de recomendação pode ser baixada junto com o texto. */
  hasRecommendationLetter?: boolean;
}
