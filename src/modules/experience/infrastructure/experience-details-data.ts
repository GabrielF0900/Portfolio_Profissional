import type { SceneDetail } from "@/shared/ui/scene-detail";
import { projectCardsData } from "./project-cards-data";
import { recommendationLetterData } from "./recommendation-letter-data";

export const experienceDetailsData: readonly SceneDetail[] = [
  ...projectCardsData.map(({ slug, title }) => ({
    id: slug,
    label: `${title}: ver detalhes do projeto`,
  })),
  { id: recommendationLetterData.id, label: `${recommendationLetterData.title}: ler a carta` },
];
