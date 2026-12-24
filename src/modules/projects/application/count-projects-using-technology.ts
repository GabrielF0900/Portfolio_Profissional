import { usesTechnology } from "../domain/project";
import type { ProjectRepository } from "../domain/project-repository";

export function countProjectsUsingTechnology(
  repository: ProjectRepository,
  technologyMatcher: RegExp,
): number {
  return repository.findAll().filter((project) => usesTechnology(project, technologyMatcher))
    .length;
}
