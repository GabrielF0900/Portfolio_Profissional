"use client";

import type { MouseEvent } from "react";
import { PillButton } from "@/shared/ui/PillButton";
import { StopPanel } from "@/shared/ui/StopPanel";
import { TagList } from "@/shared/ui/TagList";
import type { ProjectStop } from "../domain/project-stop";
import {
  featuredStopsData,
  projectsOverviewData,
  type FeaturedStopText,
} from "../infrastructure/project-stops-data";
import { listIndexedProjects } from "../project-queries";
import { ProjectIndexList } from "./ProjectIndexList";

interface ProjectStopPanelsProps {
  /** Parada com o texto na tela, ou null enquanto a câmera voa. */
  visibleStop: ProjectStop | null;
  /** Projeto do índice com a miniatura em cena. */
  displayedProject: string | null;
  onFocusDetail: (id: string | null) => void;
  onOpenDetail: (id: string, event: MouseEvent<HTMLElement>) => void;
  onReturnToPlanet: () => void;
  onReadNextSection: () => void;
}

interface FeaturedProjectPanelProps {
  text: FeaturedStopText;
  isVisible: boolean;
  onOpenDetail: ProjectStopPanelsProps["onOpenDetail"];
}

const indexedProjects = listIndexedProjects();

function FeaturedProjectPanel({ text, isVisible, onOpenDetail }: FeaturedProjectPanelProps) {
  const { projectSlug, title, tagline, dateLabel, description, complement, technologies } = text;
  return (
    <StopPanel isVisible={isVisible} title={title} size="dense">
      <div>
        <p className="text-[clamp(18px,1.6vw,24px)] text-white narrow:text-[17px]">{tagline}</p>
        <p className="mt-1 text-[15px] text-apricot">{dateLabel}</p>
      </div>
      <p>{description}</p>
      <p className="narrow:hidden short:hidden">{complement}</p>
      <TagList label="Tecnologias usadas" items={technologies} />
      <PillButton onClick={(event) => onOpenDetail(projectSlug, event)}>Ver detalhes</PillButton>
    </StopPanel>
  );
}

/** Textos das sete paradas da seção Projetos. */
export function ProjectStopPanels(props: ProjectStopPanelsProps) {
  const { visibleStop, displayedProject, onFocusDetail, onOpenDetail } = props;
  const { onReturnToPlanet, onReadNextSection } = props;
  const isIndexVisible = visibleStop === "other-projects";

  return (
    <>
      <StopPanel isVisible={visibleStop === "overview"} title={projectsOverviewData.title}>
        <p>{projectsOverviewData.description}</p>
      </StopPanel>
      {featuredStopsData.map((text) => (
        <FeaturedProjectPanel
          key={text.stop}
          text={text}
          isVisible={visibleStop === text.stop}
          onOpenDetail={onOpenDetail}
        />
      ))}
      <StopPanel isVisible={isIndexVisible} title="Outros projetos" size="dense">
        <ProjectIndexList
          projects={indexedProjects}
          isVisible={isIndexVisible}
          displayedProject={displayedProject}
          onFocusDetail={onFocusDetail}
          onOpenDetail={onOpenDetail}
        />
        <div className="flex flex-wrap items-center gap-3.5">
          <PillButton
            variant="secondary"
            className="narrow:hidden low:!min-h-[46px]"
            onClick={onReturnToPlanet}
          >
            Voltar ao planeta
          </PillButton>
          <p className="flex-1 text-[15px]">
            A seguir: Tecnologias e Skills, por enquanto{" "}
            <button type="button" className="text-link" onClick={onReadNextSection}>
              em texto
            </button>
            .
          </p>
        </div>
      </StopPanel>
    </>
  );
}
