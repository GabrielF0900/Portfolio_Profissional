import { listOrganizationProjects, ProjectDetailSheet } from "@/modules/projects";
import type { DetailSheetControls } from "@/shared/ui/DetailSheet";
import { projectCardsData } from "../infrastructure/project-cards-data";
import { recommendationLetterData } from "../infrastructure/recommendation-letter-data";
import { LetterDetailSheet } from "./LetterDetailSheet";

interface ExperienceDetailSheetsProps extends Omit<DetailSheetControls, "isOpen"> {
  /** Projeto ou carta em leitura, ou null com tudo fechado. */
  openDetailId: string | null;
  onOpen: (id: string) => void;
}

const neukoxProjects = listOrganizationProjects("Neukox");

/** Detalhes dos projetos da Neukox e da carta de recomendação. */
export function ExperienceDetailSheets(props: ExperienceDetailSheetsProps) {
  const { openDetailId, onOpen, ...controls } = props;
  const openIndex = projectCardsData.findIndex(({ slug }) => slug === openDetailId);
  const nextCard = projectCardsData[(openIndex + 1) % projectCardsData.length];

  return (
    <>
      <ProjectDetailSheet
        {...controls}
        project={neukoxProjects.find(({ slug }) => slug === openDetailId) ?? null}
        onOpenNext={() => onOpen(nextCard.slug)}
      />
      <LetterDetailSheet {...controls} isOpen={openDetailId === recommendationLetterData.id} />
    </>
  );
}
