import { usesTechnology, type Project } from "../domain/project";
import type { ProjectRepository } from "../domain/project-repository";

export function listProjectsUsingTechnology(
  repository: ProjectRepository,
  technologyMatcher: RegExp,
): Project[] {
  return repository.findAll().filter((project) => usesTechnology(project, technologyMatcher));
}
