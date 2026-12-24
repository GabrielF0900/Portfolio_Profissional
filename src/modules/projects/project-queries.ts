/** Liga os casos de uso ao repositório usado pelo site. */
import { countProjectsUsingTechnology as countUsing } from "./application/count-projects-using-technology";
import { listFeaturedProjects as listFeatured } from "./application/list-featured-projects";
import { listIndexedProjects as listIndexed } from "./application/list-indexed-projects";
import { listOrganizationProjects as listByOrganization } from "./application/list-organization-projects";
import { listOtherProjects as listOthers } from "./application/list-other-projects";
import { StaticProjectRepository } from "./infrastructure/static-project-repository";

const repository = new StaticProjectRepository();

export const listFeaturedProjects = () => listFeatured(repository);
export const listOtherProjects = () => listOthers(repository);
export const listIndexedProjects = () => listIndexed(repository);
export const listOrganizationProjects = (organization: string) =>
  listByOrganization(repository, organization);
export const countProjectsUsingTechnology = (technologyMatcher: RegExp) =>
  countUsing(repository, technologyMatcher);
