import type { WebGLRenderer } from "three";
import type { OrbitalSectionOptions } from "@/shared/three/orbital-section/OrbitalSection";
import { projectArchitecturesData } from "../../infrastructure/project-architectures-data";
import { projectCaptionsData } from "../../infrastructure/project-captions-data";
import { listIndexedProjects } from "../../project-queries";
import { ProjectAtlas } from "./ProjectAtlas";

/** Monta as cinco arquiteturas e o índice. Tudo é desenhado por código, sem arquivos para baixar. */
export async function loadProjectAtlas(
  _renderer: WebGLRenderer,
  options: OrbitalSectionOptions,
): Promise<ProjectAtlas> {
  return new ProjectAtlas({
    ...options,
    architectures: projectArchitecturesData,
    otherProjects: listIndexedProjects().map(({ slug, shortTitle, category }) => ({
      slug,
      title: shortTitle,
      caption: projectCaptionsData[slug] ?? "",
      category,
    })),
  });
}
