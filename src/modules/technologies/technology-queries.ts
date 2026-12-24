/** Liga os casos de uso aos dados usados pelo site. */
import { listProjectsUsingTechnology } from "@/modules/projects";
import { listTechnologyUsages as listUsages } from "./application/list-technology-usages";
import type { TechnologyId } from "./domain/technology";
import { technologyAreasData } from "./infrastructure/technologies-data";

const usages = listUsages(technologyAreasData, listProjectsUsingTechnology);

export const listTechnologyUsages = () => usages;
export const countProjectsOf = (id: TechnologyId): number =>
  usages.find(({ technology }) => technology.id === id)?.projects.length ?? 0;
