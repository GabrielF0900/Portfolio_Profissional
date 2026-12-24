import type { Project } from "@/modules/projects";
import type { Technology, TechnologyArea } from "../domain/technology";

/** Uma tecnologia, a área dela e os projetos do portfólio em que aparece. */
export interface TechnologyUsage {
  technology: Technology;
  areaName: string;
  projects: readonly Project[];
}

/** Tecnologias que aparecem em pelo menos um projeto, na ordem dos racks. */
export function listTechnologyUsages(
  areas: readonly TechnologyArea[],
  findProjects: (technologyMatcher: RegExp) => readonly Project[],
): TechnologyUsage[] {
  return areas.flatMap(({ name, technologies }) =>
    technologies
      .map((technology) => ({
        technology,
        areaName: name,
        projects: technology.projectMatcher ? findProjects(technology.projectMatcher) : [],
      }))
      .filter(({ projects }) => projects.length > 0),
  );
}
