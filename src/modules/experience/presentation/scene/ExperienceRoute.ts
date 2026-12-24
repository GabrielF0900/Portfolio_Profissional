import type { Texture } from "three";
import type { FrameContext } from "@/shared/three/frame-context";
import {
  OrbitalSection,
  type OrbitalSectionOptions,
} from "@/shared/three/orbital-section/OrbitalSection";
import { StarMarker } from "@/shared/three/station/StarMarker";
import { experienceStops, type ExperienceStop } from "../../domain/experience-stop";
import { DeploymentStation } from "./deployment/DeploymentStation";
import { ExperienceCamera } from "./ExperienceCamera";
import { LeadershipStation } from "./leadership/LeadershipStation";
import { NeukoxStation } from "./neukox/NeukoxStation";
import { LightRoute } from "./route/LightRoute";
import { stationPlacements, stationPositions } from "./route-layout";
import { RumoStation } from "./rumo/RumoStation";

export interface ExperienceRouteOptions extends OrbitalSectionOptions {
  letterPage: Texture;
}

const starNames = ["Neukox", "Do código ao deploy", "Liderança", "Rumo"];
const STATION_START = 0.42;
/** A luz sai de Salvador depois que a câmera já está a caminho. */
const ROUTE_START = 0.55;
const UPCOMING_STAR_BRIGHTNESS = 0.55;

/** Seção Experiência: uma rota de luz e quatro estações em volta do planeta. */
export class ExperienceRoute extends OrbitalSection<ExperienceStop> {
  private readonly route: LightRoute;
  private readonly stars: readonly StarMarker[];

  constructor({ letterPage, ...options }: ExperienceRouteOptions) {
    super(options, {
      stops: experienceStops,
      camera: new ExperienceCamera(),
      stationStart: STATION_START,
    });
    const { context } = this;
    this.route = new LightRoute(context);
    this.stars = stationPositions.map(
      (position, index) => new StarMarker(context, { name: starNames[index], index, position }),
    );
    this.assemble(
      [
        new NeukoxStation(context, stationPlacements[0]),
        new DeploymentStation(context, stationPlacements[1]),
        new LeadershipStation(context, stationPlacements[2]),
        new RumoStation(context, stationPlacements[3], letterPage),
      ],
      [this.route, ...this.stars],
    );
  }

  protected resetSurroundings(): void {
    this.route.reset();
  }

  protected animateSurroundings(frame: FrameContext): void {
    const { deltaSeconds, viewport, prefersReducedMotion } = frame;
    const { rawPresence } = this.camera;
    this.route.update(deltaSeconds, {
      stationIndex: this.stopIndex === 0 ? null : this.stopIndex - 1,
      isGrowing: this.isVisiting && rawPresence > ROUTE_START,
      presence: rawPresence,
      prefersReducedMotion,
    });
    this.stars.forEach((star, index) =>
      star.update(deltaSeconds, {
        brightness: this.getStarBrightness(index),
        showsName: this.stopIndex === 0,
        nameScale: viewport.isNarrow ? 1.6 : 1.55,
      }),
    );
  }

  /** A estrela acende quando a luz chega nela e dá lugar à estação durante a visita. */
  private getStarBrightness(index: number): number {
    const { litFraction, stationFractions } = this.route;
    const isLit = litFraction > stationFractions[index] - 0.02;
    if (!this.isVisiting || !isLit || this.stopIndex === index + 1) return 0;
    if (this.stopIndex === 0) return 1;
    return index < this.stopIndex ? 0 : UPCOMING_STAR_BRIGHTNESS;
  }
}
