import type { DetailSheetControls } from "@/shared/ui/DetailSheet";
import { listFeaturedProjects, listIndexedProjects } from "../project-queries";
import { ProjectDetailSheet, type ProjectDetailSheetProps } from "./ProjectDetailSheet";

interface ProjectDetailSheetsProps
  extends Omit<DetailSheetControls, "isOpen">,
    Pick<ProjectDetailSheetProps, "returnTo"> {
  /** Projeto em leitura, ou null com tudo fechado. */
  openDetailId: string | null;
  onOpen: (id: string) => void;
}

const featuredProjects = listFeaturedProjects();
const indexedProjects = listIndexedProjects();

/** Detalhes dos projetos da visita. "Próximo" segue dentro dos destaques ou dentro do índice. */
export function ProjectDetailSheets(props: ProjectDetailSheetsProps) {
  const { openDetailId, onOpen, ...controls } = props;
  const isFeatured = featuredProjects.some(({ slug }) => slug === openDetailId);
  const projects = isFeatured ? featuredProjects : indexedProjects;
  const openIndex = projects.findIndex(({ slug }) => slug === openDetailId);
  const nextProject = projects[(openIndex + 1) % projects.length];

  return (
    <ProjectDetailSheet
      {...controls}
      project={projects[openIndex] ?? null}
      onOpenNext={() => onOpen(nextProject.slug)}
    />
  );
}
