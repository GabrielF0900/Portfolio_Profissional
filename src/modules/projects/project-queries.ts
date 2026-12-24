/** Liga os casos de uso ao repositório usado pelo site. */
import { listFeaturedProjects as listFeatured } from "./application/list-featured-projects";
import { listIndexedProjects as listIndexed } from "./application/list-indexed-projects";
import { listOrganizationProjects as listByOrganization } from "./application/list-organization-projects";
import { listOtherProjects as listOthers } from "./application/list-other-projects";
import { listProjectsUsingTechnology as listUsing } from "./application/list-projects-using-technology";
import { StaticProjectRepository } from "./infrastructure/static-project-repository";

const repository = new StaticProjectRepository();

export const listFeaturedProjects = () => listFeatured(repository);
export const listOtherProjects = () => listOthers(repository);
export const listIndexedProjects = () => listIndexed(repository);
export const listOrganizationProjects = (organization: string) =>
  listByOrganization(repository, organization);
export const listProjectsUsingTechnology = (technologyMatcher: RegExp) =>
  listUsing(repository, technologyMatcher);
