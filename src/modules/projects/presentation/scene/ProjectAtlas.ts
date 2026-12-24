import type { FrameContext } from "@/shared/three/frame-context";
import {
  OrbitalSection,
  type OrbitalSectionOptions,
} from "@/shared/three/orbital-section/OrbitalSection";
import type { OverviewStars } from "@/shared/three/orbital-section/OverviewStars";
import type { ProjectArchitecture } from "../../domain/project-architecture";
import { projectStops, type ProjectStop } from "../../domain/project-stop";
import { ArchitectureStation } from "./architecture/ArchitectureStation";
import { createProjectStars } from "./overview/project-stars";
import { ProjectBeams } from "./overview/ProjectBeams";
import { ProjectIndexStation, type IndexedProject } from "./project-index/ProjectIndexStation";
import { stationPlacements } from "./projects-layout";
import { ProjectsCamera } from "./ProjectsCamera";

export interface ProjectAtlasOptions extends OrbitalSectionOptions {
  /** Os cinco projetos em destaque, na ordem da visita. */
  architectures: readonly ProjectArchitecture[];
  otherProjects: readonly IndexedProject[];
}

const STATION_START = 0.45;
/** As colunas de luz sobem quando o planeta já está enquadrado, e as estrelas logo depois. */
const BEAMS_START = 0.55;
const STARS_START = 0.6;

/** Seção Projetos: cinco pontos acesos no planeta e o índice dos outros projetos. */
export class ProjectAtlas extends OrbitalSection<ProjectStop> {
  private readonly beams: ProjectBeams;
  private readonly stars: OverviewStars;
  private readonly index: ProjectIndexStation;

  constructor({ architectures, otherProjects, ...options }: ProjectAtlasOptions) {
    super(options, {
      stops: projectStops,
      camera: new ProjectsCamera(),
      stationStart: STATION_START,
    });
    const { context } = this;
    this.beams = new ProjectBeams(context);
    this.stars = createProjectStars(context);
    this.index = new ProjectIndexStation(
      context,
      stationPlacements[architectures.length],
      otherProjects,
    );
    this.assemble(
      [
        ...architectures.map(
          (architecture, index) =>
            new ArchitectureStation(context, stationPlacements[index], architecture),
        ),
        this.index,
      ],
      [this.beams, this.stars],
    );
  }

  override get displayedDetail(): string | null {
    return this.index.displayedProject;
  }

  protected override resetSurroundings(): void {
    this.beams.reset();
  }

  protected animateSurroundings(frame: FrameContext): void {
    const { rawPresence, flightCompletion } = this.camera;
    const isShowingPlanet = this.isAtOverview && rawPresence > BEAMS_START;
    this.beams.update(frame.deltaSeconds, isShowingPlanet);
    this.stars.update(frame, isShowingPlanet && flightCompletion > STARS_START);
  }
}
