import { belongsToOrganization, type Project } from "../domain/project";
import type { ProjectRepository } from "../domain/project-repository";

export function listOrganizationProjects(
  repository: ProjectRepository,
  organization: string,
): Project[] {
  return repository
    .findAll()
    .filter((project) => belongsToOrganization(project, organization));
}
