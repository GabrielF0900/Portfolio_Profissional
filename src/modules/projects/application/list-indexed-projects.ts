import type { Project } from "../domain/project";
import type { ProjectRepository } from "../domain/project-repository";
import { listOtherProjects } from "./list-other-projects";

/** Projetos fora do destaque, com os de equipe por último. */
export function listIndexedProjects(repository: ProjectRepository): Project[] {
  const projects = listOtherProjects(repository);
  return [
    ...projects.filter(({ team }) => !team?.name),
    ...projects.filter(({ team }) => team?.name),
  ];
}
