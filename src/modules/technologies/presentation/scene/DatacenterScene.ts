import { Color, Group, Scene, type Object3D, type WebGLRenderer } from "three";
import { clamp } from "@/shared/math/interpolation";
import { disableFrustumCulling } from "@/shared/three/disable-frustum-culling";
import type { FrameContext } from "@/shared/three/frame-context";
import type { DetailTarget } from "@/shared/three/station/OrbitalStation";
import type { StationContext } from "@/shared/three/station/station-context";
import { technologyStops, type TechnologyStop } from "../../domain/technology-stop";
import { skillsData } from "../../infrastructure/skills-data";
import { technologyAreasData } from "../../infrastructure/technologies-data";
import { ArrivalScenery } from "./arrival/ArrivalScenery";
import { createCoreRoom, createCorridorShell } from "./corridor/corridor-shell";
import { createCorridorDust } from "./corridor/corridor-dust";
import { createDataLines } from "./corridor/data-lines";
import { createLightArches } from "./corridor/light-arches";
import { PolishedFloor } from "./corridor/PolishedFloor";
import { createServerRows } from "./corridor/server-rows";
import { DatacenterCamera } from "./DatacenterCamera";
import { FiberTunnel } from "./launch/FiberTunnel";
import { getCoreCharge, getSecondsOverCity, isOverCity } from "./launch/launch-flight";
import { TechnologyRack } from "./racks/TechnologyRack";
import { SkillBadge } from "./skills/SkillBadge";
import { SkillsCore } from "./skills/SkillsCore";

export interface DatacenterSceneOptions {
  time: StationContext["uniforms"]["uTime"];
  noise: StationContext["uniforms"]["uNoise"];
  isCompact: boolean;
  textFontFamily: string;
  displayFontFamily: string;
}

export interface DatacenterView {
  /** Posição suavizada do ponteiro, de -1 a 1. */
  pointer: { x: number; y: number };
  focusedDetail: string | null;
}

/** Cor do que fica além das paredes, como o alto da sala do núcleo. */
const DARK_CEILING = [0.012, 0.028, 0.075] as const;
/** Parte do voo a partir da qual o rack sai da fila ou as habilidades se abrem. */
const RACK_REVEAL_START = 0.42;
const SKILLS_REVEAL_START = 0.5;
const SKILLS_SPEED = { reveal: 0.42, hide: 0.6, reducedMotion: 4 };
/** Mais longe que isto, o piso do corredor nem aparece na tela. */
const REFLECTION_START_Z = 34;

/** O datacenter, onde acontece a seção Tecnologias e Skills. */
export class DatacenterScene {
  readonly scene = new Scene();
  /** Tudo o que existe além da fibra óptica, que às vezes cobre a tela inteira. */
  private readonly place = new Group();
  private readonly fiber: FiberTunnel;
  private readonly view = new DatacenterCamera();
  private readonly context: StationContext;
  private readonly floor: PolishedFloor;
  private readonly dust: Object3D;
  private readonly racks: readonly TechnologyRack[];
  private readonly core: SkillsCore;
  private readonly badges: readonly SkillBadge[];
  private arrival: ArrivalScenery | null = null;
  private stop: TechnologyStop = "datacenter";
  private skillsPresentation = 0;

  constructor(private readonly options: DatacenterSceneOptions) {
    const { time, noise, isCompact, textFontFamily } = options;
    this.context = {
      uniforms: {
        uTime: time,
        uNoise: noise,
        uCameraPosition: { value: this.view.camera.position },
      },
      pixelScale: { value: 1 },
      isCompact,
      fontFamily: textFontFamily,
    };
    const { context } = this;
    this.scene.background = new Color(...DARK_CEILING);
    this.floor = new PolishedFloor(context);
    this.dust = createCorridorDust(context);
    this.racks = technologyAreasData.map((area, index) => new TechnologyRack(context, area, index));
    this.core = new SkillsCore(context);
    this.badges = skillsData.map((skill, index) => new SkillBadge(context, skill, index));
    this.fiber = new FiberTunnel(time);
    this.scene.add(this.place, this.fiber.object);
    this.place.add(
      createServerRows(context),
      createCorridorShell(context),
      createCoreRoom(context),
      createLightArches(context),
      createDataLines(context),
      this.floor.object,
      this.dust,
      this.core.object,
      ...this.racks.map(({ object }) => object),
      ...this.badges.map(({ object }) => object),
    );
    disableFrustumCulling(this.scene);
  }

  get camera() {
    return this.view.camera;
  }

  get isArrivalReady(): boolean {
    return this.arrival !== null;
  }

  get detailTargets(): readonly DetailTarget[] {
    const rack = this.racks[technologyStops.indexOf(this.stop) - 1];
    return rack && !this.view.isLeaving ? rack.detailTargets : [];
  }

  /** Monta a cidade e o prédio sem travar a página, para a chegada começar pronta. */
  async prepareArrival(renderer: WebGLRenderer): Promise<void> {
    const arrival = new ArrivalScenery(this.context, this.options.displayFontFamily);
    disableFrustumCulling(arrival.object);
    await renderer.compileAsync(arrival.object, this.camera, this.scene);
    this.place.add(arrival.object);
    this.arrival = arrival;
  }

  /** Voo sobre a cidade até a primeira parada. */
  arrive(seconds: number): void {
    this.reset();
    this.view.arrive(seconds);
  }

  /** A visita começa na porta do corredor. */
  skipArrival(): void {
    this.reset();
    this.view.enterCorridor();
  }

  /** Se a câmera ainda vem da cidade, ela termina a chegada no próprio ritmo. */
  enter(stop: TechnologyStop, seconds: number): void {
    this.stop = stop;
    if (!this.view.isArriving) this.view.flyTo(stop, seconds);
  }

  showStop(stop: TechnologyStop, seconds: number): void {
    this.stop = stop;
    this.view.flyTo(stop, seconds);
  }

  depart(seconds: number): void {
    this.view.depart(seconds);
  }

  /** Saída trabalhada: núcleo, fibra óptica e o facho de luz sobre a cidade. */
  launch(seconds: number): void {
    this.view.launch(seconds);
  }

  update(frame: FrameContext, { pointer, focusedDetail }: DatacenterView): void {
    const time = this.context.uniforms.uTime.value;
    const { camera } = this.view;
    this.context.pixelScale.value = frame.pixelScale;
    this.view.update(frame, time, pointer);
    const { launchSeconds } = this.view;
    const isLaunchingOverCity = launchSeconds !== null && isOverCity(launchSeconds);
    this.arrival?.update(
      camera.position.z,
      isLaunchingOverCity ? getSecondsOverCity(launchSeconds) : null,
    );
    this.fiber.update(launchSeconds, frame.viewport.aspect);
    this.place.visible = !this.fiber.coversScreen;

    const sceneFrame = { ...frame, camera, time };
    const { flightCompletion, isLeaving } = this.view;
    this.racks.forEach((rack, index) => {
      const isChosen = this.stop === technologyStops[index + 1] && !isLeaving;
      rack.update({
        ...sceneFrame,
        isActive: isChosen && flightCompletion > RACK_REVEAL_START,
        isWaiting: isChosen && flightCompletion <= RACK_REVEAL_START,
        isOverview: this.stop === "datacenter",
        focusedDetail,
      });
    });
    this.updateSkills(sceneFrame);
  }

  /** O reflexo do piso é desenhado antes do resto do quadro. */
  prepareFrame(renderer: WebGLRenderer): void {
    const { camera } = this.view;
    if (camera.position.z > REFLECTION_START_Z || this.fiber.coversScreen) return;
    const outdoors = this.arrival?.outdoors;
    const wasOutdoorsVisible = outdoors?.visible ?? false;
    if (outdoors) outdoors.visible = false;
    const wasFiberVisible = this.fiber.object.visible;
    this.fiber.object.visible = false;
    this.dust.visible = false;
    this.floor.renderReflection(renderer, this.scene, camera);
    this.dust.visible = true;
    this.fiber.object.visible = wasFiberVisible;
    if (outdoors) outdoors.visible = wasOutdoorsVisible;
  }

  dispose(): void {
    this.floor.dispose();
  }

  private reset(): void {
    this.stop = "datacenter";
    this.skillsPresentation = 0;
    this.racks.forEach((rack) => rack.reset());
  }

  private updateSkills(frame: FrameContext & { time: number }): void {
    const { deltaSeconds, prefersReducedMotion, viewport, time } = frame;
    const { flightCompletion, isLeaving, launchSeconds } = this.view;
    const isAtSkills = this.stop === "skills" && !isLeaving;
    const revealSpeed = prefersReducedMotion ? SKILLS_SPEED.reducedMotion : SKILLS_SPEED.reveal;
    if (!isAtSkills || flightCompletion > SKILLS_REVEAL_START) {
      this.skillsPresentation = clamp(
        this.skillsPresentation + deltaSeconds * (isAtSkills ? revealSpeed : -SKILLS_SPEED.hide),
      );
    }
    this.core.update({
      time,
      deltaSeconds,
      prefersReducedMotion,
      isAtSkills,
      isAwake: isAtSkills || this.stop === "datacenter" || launchSeconds !== null,
      charge: launchSeconds === null ? 0 : getCoreCharge(launchSeconds),
    });
    this.badges.forEach((badge) =>
      badge.update({
        time,
        deltaSeconds,
        prefersReducedMotion,
        presentation: this.skillsPresentation,
        isNarrow: viewport.isNarrow,
      }),
    );
  }
}
