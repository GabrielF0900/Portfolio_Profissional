import { Group, type Matrix4 } from "three";
import type { Rgb } from "@/shared/three/merge-colored-geometries";
import { createLightPlane } from "@/shared/three/station/light-plane";
import { OrbitalStation, type StationFrame } from "@/shared/three/station/OrbitalStation";
import type { StationContext } from "@/shared/three/station/station-context";
import type { ProjectCategory } from "../../../domain/project";
import { MiniatureStage } from "../miniatures/MiniatureStage";
import type { MiniatureProject } from "../miniatures/ProjectMiniature";
import { createNodePositions } from "./network-layout";
import { createNetworkCore, createNetworkLinkLights } from "./network-lights";
import { ProjectNodeLight } from "./ProjectNodeLight";
import networkHalo from "./shaders/network-halo.chunk.glsl";

export interface IndexedProject extends MiniatureProject {
  category: ProjectCategory;
}

const cloudColor: Rgb = [1, 0.62, 0.28];
const categoryColors: Readonly<Record<ProjectCategory, Rgb>> = {
  "Cloud Architecture": cloudColor,
  DevOps: cloudColor,
  Infrastructure: cloudColor,
  Backend: [0.35, 1, 0.72],
  "Full Stack": [0.55, 0.7, 1],
};
const STAGE_OPACITY = 0.75;
/** Tempo de cada miniatura no revezamento automático. */
const SECONDS_PER_PROJECT = 6.4;
const NETWORK_Y = 0.08;
const NETWORK_TILT = 0.22;

/** Índice dos outros projetos: uma rede de luzes com a miniatura de um deles no centro. */
export class ProjectIndexStation extends OrbitalStation {
  private readonly network = new Group();
  private readonly networkOpacity = { value: 0 };
  private readonly coreOpacity = { value: 0 };
  private readonly nodes: readonly ProjectNodeLight[];
  private readonly stage: MiniatureStage;
  /** Miniatura em cena, ou null antes de a estação aparecer. */
  private activeIndex: number | null = null;
  private rotationIndex = 0;
  private secondsOnProject = 0;
  private networkAngle = 0;

  constructor(
    context: StationContext,
    placement: Matrix4,
    private readonly projects: readonly IndexedProject[],
  ) {
    super(context, placement);
    const { opacity } = this;
    const positions = createNodePositions(projects.length);
    this.network.add(
      createNetworkLinkLights(context, this.networkOpacity, positions),
      createNetworkCore(context, this.coreOpacity),
    );
    this.nodes = projects.map(
      ({ category }, index) =>
        new ProjectNodeLight(context, opacity, positions[index], index, categoryColors[category]),
    );
    this.stage = new MiniatureStage(context, projects);
    const halo = createLightPlane(context, {
      shape: networkHalo,
      color: [0.3, 0.5, 1],
      size: [2.4, 2.4],
      opacity,
      renderOrder: 3.1,
    });
    halo.position.set(0, NETWORK_Y, -0.7);
    this.object.add(
      halo,
      this.network,
      this.stage.object,
      ...this.nodes.map(({ object }) => object),
    );
  }

  /** Projeto com a miniatura em cena, que a lista ao lado destaca. */
  get displayedProject(): string | null {
    return this.activeIndex === null ? null : this.projects[this.activeIndex].slug;
  }

  override update(frame: StationFrame, isActive: boolean): void {
    if (!isActive) this.activeIndex = null;
    else if (this.opacity.value > STAGE_OPACITY) this.chooseProject(frame);
    super.update(frame, isActive);
  }

  protected animate(frame: StationFrame): void {
    const { deltaSeconds, time, prefersReducedMotion, focusedDetail, camera } = frame;
    const stationOpacity = this.opacity.value;
    this.stage.faceCamera(this.object, camera);
    this.stage.update(frame, { activeIndex: this.activeIndex, stationOpacity });

    const { emphasis } = this.stage;
    this.coreOpacity.value = stationOpacity * (1 - emphasis);
    this.networkOpacity.value = stationOpacity * (1 - 0.66 * emphasis);
    /* a rede gira mais devagar enquanto a pessoa aponta para um projeto */
    const turnSpeed = prefersReducedMotion ? 0 : focusedDetail === null ? 0.1 : 0.03;
    this.networkAngle += deltaSeconds * turnSpeed;
    this.network.rotation.set(NETWORK_TILT, this.networkAngle, 0);
    this.network.position.y = NETWORK_Y;
    this.network.scale.setScalar(1 + 0.2 * emphasis);
    this.network.updateMatrix();
    this.nodes.forEach((node, index) =>
      node.update({
        deltaSeconds,
        time,
        isHighlighted: index === this.activeIndex,
        networkMatrix: this.network.matrix,
        stageEmphasis: emphasis,
      }),
    );
  }

  /** Mostra o projeto apontado pela pessoa. Sem escolha, eles se revezam sozinhos. */
  private chooseProject({ focusedDetail, deltaSeconds, prefersReducedMotion }: StationFrame): void {
    const focusedIndex = this.projects.findIndex(({ slug }) => slug === focusedDetail);
    if (focusedIndex >= 0) {
      this.rotationIndex = focusedIndex;
      this.secondsOnProject = 0;
    } else if (this.activeIndex !== null && !prefersReducedMotion) {
      this.secondsOnProject += deltaSeconds;
      if (this.secondsOnProject > SECONDS_PER_PROJECT) {
        this.secondsOnProject = 0;
        this.rotationIndex = (this.rotationIndex + 1) % this.projects.length;
      }
    }
    this.activeIndex = this.rotationIndex;
  }
}
