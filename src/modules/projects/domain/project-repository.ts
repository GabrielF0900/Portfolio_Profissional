import type { Project } from "./project";

export interface ProjectRepository {
  findAll(): readonly Project[];
}
