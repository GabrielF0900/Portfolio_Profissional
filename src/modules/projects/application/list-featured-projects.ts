import type { Project } from "../domain/project";
import type { ProjectRepository } from "../domain/project-repository";

export function listFeaturedProjects(repository: ProjectRepository): Project[] {
  return repository.findAll().filter((project) => project.isFeatured);
}
