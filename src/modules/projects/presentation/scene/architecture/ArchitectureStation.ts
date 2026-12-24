import { Group, type Matrix4 } from "three";
import { createLightDust } from "@/shared/three/station/light-dust";
import { createLightPlane } from "@/shared/three/station/light-plane";
import {
  OrbitalStation,
  type DetailTarget,
  type StationFrame,
} from "@/shared/three/station/OrbitalStation";
import type { StationContext } from "@/shared/three/station/station-context";
import type { ProjectArchitecture } from "../../../domain/project-architecture";
import { architectureColors } from "./architecture-colors";
import { ArchitecturePlatform } from "./ArchitecturePlatform";
import { ArchitectureTraffic } from "./ArchitectureTraffic";
import { ServiceNode } from "./ServiceNode";
import cityBeam from "./shaders/city-beam.chunk.glsl";
import floatingDust from "./shaders/floating-dust.chunk.glsl";

const CLICKABLE_OPACITY = 0.6;
/** Inclina a plataforma para mostrar o topo. */
const PLATFORM_TILT = 0.86;
const PLATFORM_SCALE = 0.93;
const LABEL_WIDTH = 0.68;
const READY_OPACITY = 0.95;
const FIRST_TRIP_DELAY = 0.3;

/** Um projeto em destaque: uma plataforma com a arquitetura dele funcionando. */
export class ArchitectureStation extends OrbitalStation {
  private readonly model = new Group();
  private readonly platform: ArchitecturePlatform;
  private readonly nodes: ReadonlyMap<string, ServiceNode>;
  private readonly traffic: ArchitectureTraffic;
  private secondsRunning = 0;

  constructor(
    context: StationContext,
    placement: Matrix4,
    private readonly architecture: ProjectArchitecture,
  ) {
    super(context, placement);
    const { opacity } = this;
    this.platform = new ArchitecturePlatform(context, opacity, architecture);
    this.nodes = new Map(
      architecture.nodes.map((node, index) => [
        node.id,
        new ServiceNode(context, node, index, architecture.accent),
      ]),
    );
    this.traffic = new ArchitectureTraffic(
      context,
      opacity,
      architecture,
      this.nodes,
      PLATFORM_TILT,
    );
    this.model.add(
      this.platform.object,
      this.traffic.object,
      ...[...this.nodes.values()].map(({ object }) => object),
    );
    this.object.add(this.model, ...this.createSurroundings());
    this.addNodeLabels();
  }

  override get detailTargets(): readonly DetailTarget[] {
    return this.opacity.value > CLICKABLE_OPACITY ? [this.platform.target] : [];
  }

  protected animate(frame: StationFrame): void {
    const { deltaSeconds, time, prefersReducedMotion, focusedDetail, viewport } = frame;
    const motion = prefersReducedMotion ? 0 : 1;
    this.platform.update(deltaSeconds, focusedDetail === this.architecture.projectSlug);
    this.poseModel(time, motion, viewport.isNarrow);

    const cycleTime = this.advanceCycle(deltaSeconds);
    this.simulateFailure(cycleTime * motion);
    const isRunning = motion === 1 && this.secondsRunning > FIRST_TRIP_DELAY;
    this.traffic.update(isRunning ? cycleTime : null);
    this.nodes.forEach((node) =>
      node.update({
        deltaSeconds,
        time,
        motion,
        isNarrow: viewport.isNarrow,
        stationOpacity: this.opacity.value,
        platformMatrix: this.model.matrix,
      }),
    );
  }

  /** A demonstração começa com a arquitetura inteira na tela e se repete. */
  private advanceCycle(deltaSeconds: number): number {
    if (this.opacity.value < 0.05) this.secondsRunning = 0;
    if (this.opacity.value > READY_OPACITY) this.secondsRunning += deltaSeconds;
    return this.secondsRunning % this.architecture.cycleSeconds;
  }

  private simulateFailure(cycleTime: number): void {
    const { failure } = this.architecture;
    const node = failure && this.nodes.get(failure.nodeId);
    if (node) node.isRunning = cycleTime <= failure.failsAt || cycleTime >= failure.recoversAt;
  }

  private poseModel(time: number, motion: 0 | 1, isNarrow: boolean): void {
    const { model } = this;
    model.position.y = -0.02 + Math.sin(time * 0.5) * 0.012 * motion;
    model.rotation.x = PLATFORM_TILT + Math.sin(time * 0.31) * 0.018 * motion;
    model.rotation.y = Math.sin(time * 0.23) * 0.04 * motion - (isNarrow ? 0 : 0.05);
    model.scale.setScalar(PLATFORM_SCALE * (1 + this.platform.focus * 0.012));
    model.updateMatrix();
  }

  private addNodeLabels(): void {
    this.architecture.nodes.forEach(({ id, title, role }) => {
      const node = this.nodes.get(id)!;
      node.label = this.addLabel({
        title,
        detail: role,
        position: [0, 0, 0],
        width: LABEL_WIDTH,
        opacity: node.opacity,
      });
    });
  }

  /** Feixe de luz até a cidade e poeira em volta da plataforma. */
  private createSurroundings() {
    const { context, opacity } = this;
    const beam = createLightPlane(context, {
      shape: cityBeam,
      color: architectureColors[this.architecture.accent],
      size: [1.5, 1.7],
      opacity,
      renderOrder: 3,
    });
    beam.position.set(0, -1.12, -0.3);
    const dust = createLightDust(context, {
      motion: floatingDust,
      count: context.isCompact ? 24 : 60,
      color: [0.5, 0.8, 1],
      size: 6.5,
      opacity,
    });
    return [beam, dust];
  }
}
