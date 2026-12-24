import { projectCardsData } from "./project-cards-data";
import { recommendationLetterData } from "./recommendation-letter-data";

/** Um objeto da cena que abre um detalhe, com o nome lido pelos leitores de tela. */
export interface ExperienceDetail {
  id: string;
  label: string;
}

export const experienceDetailsData: readonly ExperienceDetail[] = [
  ...projectCardsData.map(({ slug, title }) => ({
    id: slug,
    label: `${title}: ver detalhes do projeto`,
  })),
  { id: recommendationLetterData.id, label: `${recommendationLetterData.title}: ler a carta` },
];
