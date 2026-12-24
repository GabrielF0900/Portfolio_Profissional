"use client";

import Image from "next/image";
import { useLastValue } from "@/shared/state/use-last-value";
import { DetailSheet, type DetailSheetControls } from "@/shared/ui/DetailSheet";
import { HighlightedList } from "@/shared/ui/HighlightedList";
import { PillButton } from "@/shared/ui/PillButton";
import { PillLink } from "@/shared/ui/PillLink";
import { TagList } from "@/shared/ui/TagList";
import type { Project } from "../domain/project";

export interface ProjectDetailSheetProps extends Omit<DetailSheetControls, "isOpen"> {
  /** Projeto aberto, ou null com o painel fechado. */
  project: Project | null;
  onOpenNext: () => void;
  /** De onde a pessoa veio, quando o projeto foi aberto a partir de outro painel. */
  returnTo?: { label: string; onReturn: () => void };
}

/** Detalhes de um projeto, por cima da cena 3D. */
export function ProjectDetailSheet(props: ProjectDetailSheetProps) {
  const { project: openProject, onOpenNext, returnTo, ...controls } = props;
  const project = useLastValue(openProject);
  if (!project) return null;
  const { shortTitle, tagline, periodLabel, summary, keyPoints, mainTechnologies } = project;
  const { image, links } = project;

  return (
    <DetailSheet
      {...controls}
      isOpen={openProject !== null}
      layout="screenshot"
      title={shortTitle}
      subtitle={tagline}
      dateLabel={periodLabel}
      figure={
        <Image
          key={image.src}
          src={image.src}
          alt={image.alt}
          width={1100}
          height={619}
          sizes="(max-aspect-ratio: 9/10) 100vw, 600px"
          className="h-auto w-full"
        />
      }
    >
      <p>{summary}</p>
      <HighlightedList items={keyPoints} />
      <TagList label="Tecnologias usadas" items={mainTechnologies} />
      <div className="flex flex-wrap gap-3 pt-2">
        <PillLink href={links.github} destination="github_projeto">
          Ver no GitHub
        </PillLink>
        <PillButton variant="secondary" onClick={onOpenNext}>
          Próximo projeto
        </PillButton>
        {returnTo && (
          <PillButton variant="secondary" onClick={returnTo.onReturn}>
            Voltar para {returnTo.label}
          </PillButton>
        )}
      </div>
    </DetailSheet>
  );
}
