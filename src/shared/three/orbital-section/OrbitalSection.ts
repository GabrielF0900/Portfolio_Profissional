import { Group } from "three";
import { disableFrustumCulling } from "../disable-frustum-culling";
import type { FrameContext } from "../frame-context";
import type { SectionCameraView } from "../section-camera-view";
import type { DetailTarget, OrbitalStation } from "../station/OrbitalStation";
import type { StationContext } from "../station/station-context";
import type { OrbitalSectionCamera } from "./OrbitalSectionCamera";

export type OrbitalSectionOptions = Omit<StationContext, "pixelScale">;

export interface OrbitalSectionView {
  pointer: { x: number; y: number };
  focusedDetail: string | null;
}

/** Visão da seção inteira e as estações, na ordem da visita. */
interface OrbitalSectionPlan<StopId extends string> {
  stops: readonly StopId[];
  camera: OrbitalSectionCamera;
  /** Parte do voo a partir da qual a estação de destino começa a aparecer. */
  stationStart: number;
}

/** Seção em volta do planeta: uma visão geral e, em cada parada seguinte, uma estação ou só o céu. */
export abstract class OrbitalSection<StopId extends string = string> {
  readonly object = new Group();
  protected readonly context: StationContext;
  protected stopIndex = 0;
  protected isVisiting = false;
  private readonly pixelScale = { value: 1 };
  private stations: readonly OrbitalStation[] = [];

  constructor(
    options: OrbitalSectionOptions,
    private readonly plan: OrbitalSectionPlan<StopId>,
  ) {
    this.context = { ...options, pixelScale: this.pixelScale };
    this.object.visible = false;
  }

  /** Atualiza o que existe além das estações: rotas, órbitas e estrelas. */
  protected abstract animateSurroundings(frame: FrameContext): void;

  /** Volta ao começo o que cresce ou acende durante a visita. */
  protected resetSurroundings(): void {}

  get cameraView(): SectionCameraView {
    return this.camera;
  }

  /** Visão geral da seção, com a Lua em cena. */
  get isAtOverview(): boolean {
    return this.isVisiting && this.stopIndex === 0;
  }

  /** Detalhe que a cena mostra por conta própria, para o texto ao lado acompanhar. */
  get displayedDetail(): string | null {
    return null;
  }

  /** Objetos que abrem um detalhe na parada atual. */
  get detailTargets(): readonly DetailTarget[] {
    if (!this.isVisiting || this.stopIndex === 0) return [];
    return this.stations[this.stopIndex - 1]?.detailTargets ?? [];
  }

  enter(stop: StopId, seconds: number): void {
    if (this.camera.rawPresence === 0) {
      this.resetSurroundings();
      this.stations.forEach((station) => station.reset());
    }
    this.isVisiting = true;
    this.stopIndex = this.plan.stops.indexOf(stop);
    this.camera.appear(this.stopIndex, seconds);
  }

  showStop(stop: StopId, seconds: number): void {
    this.stopIndex = this.plan.stops.indexOf(stop);
    this.camera.flyTo(this.stopIndex, seconds);
  }

  depart(seconds: number): void {
    this.isVisiting = false;
    this.camera.disappear(seconds);
  }

  /** Apaga as estações, mas segura a câmera até a próxima seção assumir. */
  handOver(): void {
    this.isVisiting = false;
  }

  /** Sai de cena na hora se a visita já terminou, atrás de outra seção. */
  releaseIfCovered(): void {
    if (!this.isVisiting) this.camera.cut();
  }

  update(frame: FrameContext, { pointer, focusedDetail }: OrbitalSectionView): void {
    const { deltaSeconds, viewport, prefersReducedMotion } = frame;
    this.pixelScale.value = frame.pixelScale;
    this.camera.update({
      deltaSeconds,
      viewport,
      pointer: prefersReducedMotion ? { x: 0, y: 0 } : pointer,
    });
    this.object.visible = this.camera.rawPresence > 0;
    if (!this.object.visible) return;

    this.animateSurroundings(frame);
    const time = this.context.uniforms.uTime.value;
    const hasArrived = this.camera.flightCompletion > this.plan.stationStart;
    this.stations.forEach((station, index) => {
      const isActive = this.isVisiting && this.stopIndex === index + 1 && hasArrived;
      station.update({ ...frame, time, focusedDetail }, isActive);
    });
  }

  protected get camera(): OrbitalSectionCamera {
    return this.plan.camera;
  }

  /** Coloca as estações em cena, com o que mais houver em volta delas. */
  protected assemble(
    stations: readonly OrbitalStation[],
    surroundings: readonly { object: Group["children"][number] }[],
  ): void {
    this.stations = stations;
    this.object.add(...[...surroundings, ...stations].map(({ object }) => object));
    disableFrustumCulling(this.object);
  }
}
