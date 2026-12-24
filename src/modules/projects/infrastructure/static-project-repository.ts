import type { Project } from "../domain/project";
import type { ProjectRepository } from "../domain/project-repository";
import { projectsData } from "./projects-data";

export class StaticProjectRepository implements ProjectRepository {
  findAll(): readonly Project[] {
    return projectsData;
  }
}
