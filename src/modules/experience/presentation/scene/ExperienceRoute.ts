import { Group, type Texture } from "three";
import { disableFrustumCulling } from "@/shared/three/disable-frustum-culling";
import type { FrameContext } from "@/shared/three/frame-context";
import type { SectionCameraView } from "@/shared/three/section-camera-view";
import type { DetailTarget, OrbitalStation } from "@/shared/three/station/OrbitalStation";
import { StarMarker } from "@/shared/three/station/StarMarker";
import type { StationContext } from "@/shared/three/station/station-context";
import { experienceStops, type ExperienceStop } from "../../domain/experience-stop";
import { DeploymentStation } from "./deployment/DeploymentStation";
import { ExperienceCamera } from "./ExperienceCamera";
import { LeadershipStation } from "./leadership/LeadershipStation";
import { NeukoxStation } from "./neukox/NeukoxStation";
import { LightRoute } from "./route/LightRoute";
import { stationPlacements, stationPositions } from "./route-layout";
import { RumoStation } from "./rumo/RumoStation";

export interface ExperienceRouteOptions extends Omit<StationContext, "pixelScale"> {
  letterPage: Texture;
}

export interface ExperienceView {
  pointer: { x: number; y: number };
  focusedDetail: string | null;
}

const starNames = ["Neukox", "Do código ao deploy", "Liderança", "Rumo"];
/** Parte do voo a partir da qual a estação de destino começa a aparecer. */
const STATION_START = 0.42;
/** A luz sai de Salvador depois que a câmera já está a caminho. */
const ROUTE_START = 0.55;
const UPCOMING_STAR_BRIGHTNESS = 0.55;

/** Seção Experiência: uma rota de luz e quatro estações em volta do planeta. */
export class ExperienceRoute {
  readonly object = new Group();
  private readonly pixelScale = { value: 1 };
  private readonly time;
  private readonly route: LightRoute;
  private readonly stations: readonly OrbitalStation[];
  private readonly stars: readonly StarMarker[];
  private readonly view = new ExperienceCamera();
  private stopIndex = 0;
  private isVisiting = false;

  constructor({ letterPage, ...options }: ExperienceRouteOptions) {
    const context: StationContext = { ...options, pixelScale: this.pixelScale };
    this.time = options.uniforms.uTime;
    this.route = new LightRoute(context);
    this.stations = [
      new NeukoxStation(context, stationPlacements[0]),
      new DeploymentStation(context, stationPlacements[1]),
      new LeadershipStation(context, stationPlacements[2]),
      new RumoStation(context, stationPlacements[3], letterPage),
    ];
    this.stars = stationPositions.map(
      (position, index) => new StarMarker(context, starNames[index], index, position),
    );
    this.object.add(
      this.route.object,
      ...this.stations.map(({ object }) => object),
      ...this.stars.map(({ object }) => object),
    );
    disableFrustumCulling(this.object);
    this.object.visible = false;
  }

  get cameraView(): SectionCameraView {
    return this.view;
  }

  /** Visão da rota inteira, com Salvador e a Lua em cena. */
  get isAtOverview(): boolean {
    return this.isVisiting && this.stopIndex === 0;
  }

  /** Objetos que abrem um detalhe na parada atual. */
  get detailTargets(): readonly DetailTarget[] {
    if (!this.isVisiting || this.stopIndex === 0) return [];
    return this.stations[this.stopIndex - 1].detailTargets;
  }

  enter(stop: ExperienceStop, seconds: number): void {
    if (this.view.rawPresence === 0) {
      this.route.reset();
      this.stations.forEach((station) => station.reset());
    }
    this.isVisiting = true;
    this.stopIndex = experienceStops.indexOf(stop);
    this.view.appear(this.stopIndex, seconds);
  }

  showStop(stop: ExperienceStop, seconds: number): void {
    this.stopIndex = experienceStops.indexOf(stop);
    this.view.flyTo(this.stopIndex, seconds);
  }

  depart(seconds: number): void {
    this.isVisiting = false;
    this.view.disappear(seconds);
  }

  update(frame: FrameContext, { pointer, focusedDetail }: ExperienceView): void {
    const { deltaSeconds, viewport, prefersReducedMotion } = frame;
    this.pixelScale.value = frame.pixelScale;
    this.view.update({
      deltaSeconds,
      viewport,
      pointer: prefersReducedMotion ? { x: 0, y: 0 } : pointer,
    });
    const { rawPresence, flightCompletion } = this.view;
    this.object.visible = rawPresence > 0;
    if (!this.object.visible) return;

    this.route.update(deltaSeconds, {
      stationIndex: this.stopIndex === 0 ? null : this.stopIndex - 1,
      isGrowing: this.isVisiting && rawPresence > ROUTE_START,
      presence: rawPresence,
      prefersReducedMotion,
    });
    const stationFrame = { ...frame, time: this.time.value, focusedDetail };
    this.stations.forEach((station, index) => {
      const isActive =
        this.isVisiting && this.stopIndex === index + 1 && flightCompletion > STATION_START;
      station.update(stationFrame, isActive);
    });
    this.stars.forEach((star, index) =>
      star.update(deltaSeconds, {
        brightness: this.getStarBrightness(index),
        showsName: this.stopIndex === 0,
        nameScale: viewport.isNarrow ? 1.8 : 1.55,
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
