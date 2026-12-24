import { Scene, type IUniform, type Texture } from "three";
import { clamp } from "@/shared/math/interpolation";
import type { FrameContext } from "@/shared/three/frame-context";
import type { AboutStop } from "../../domain/about-stop";
import { toCompassDirection } from "./compass-direction";
import { CloudLayer } from "./environment/CloudLayer";
import { createCoast } from "./environment/Coast";
import { createSea } from "./environment/Sea";
import { ShootingStars } from "./environment/ShootingStars";
import { createSkyDome } from "./environment/SkyDome";
import { Lighthouse } from "./lighthouse/Lighthouse";
import { Portrait, type PortraitPhoto } from "./portrait/Portrait";
import { ResumePages } from "./resume/ResumePages";
import { DAWN_HEADING, placeAround } from "./salvador-layout";
import { createSalvadorUniforms } from "./salvador-uniforms";
import { SalvadorCamera } from "./SalvadorCamera";
import { FishingScene } from "./sailboat/FishingScene";
import { Sailboat } from "./sailboat/Sailboat";
import { CloudSymbol } from "./strengths/cloud/CloudSymbol";
import { EyeSymbol } from "./strengths/eye/EyeSymbol";
import { KanbanSymbol } from "./strengths/kanban/KanbanSymbol";
import { StrengthDisplay } from "./strengths/StrengthDisplay";
import { createCloudPuffTexture } from "./textures/create-cloud-puff-texture";
import { DolphinPod } from "./wildlife/DolphinPod";
import { HumpbackWhale } from "./wildlife/HumpbackWhale";
import { getDolphinPath, whalePath } from "./wildlife/sea-life-paths";
import { createSeagulls } from "./wildlife/Seagulls";

export interface SalvadorSceneOptions {
  time: IUniform<number>;
  isCompact: boolean;
  textFontFamily: string;
  photo: PortraitPhoto;
  resumePages: { front: Texture; back: Texture };
  prefersReducedMotion: boolean;
}

/** Parte do voo a partir da qual a figura da próxima parada começa a se formar. */
const FORMATION_START = 0.34;
/** Altura da câmera abaixo da qual a vida no mar e os meteoros aparecem. */
const SURFACE_ALTITUDE = 40;
const CALM_SEA = 0.72;
const DAWN_SEA = 1.05;

/** O mar em frente ao Farol da Barra, onde acontece a seção Sobre. */
export class SalvadorScene {
  readonly scene = new Scene();
  private readonly view = new SalvadorCamera();
  private readonly uniforms;
  private readonly pixelScale = { value: 1 };
  private readonly prefersReducedMotion: boolean;
  private readonly clouds: CloudLayer;
  private readonly shootingStars: ShootingStars;
  private readonly lighthouse: Lighthouse;
  private readonly portrait: Portrait;
  private readonly strengths: Readonly<Partial<Record<AboutStop, StrengthDisplay>>>;
  private readonly resume: ResumePages;
  private readonly distantBoat: Sailboat;
  private readonly fishingBoat: Sailboat;
  private readonly fishing: FishingScene;
  private readonly dolphins: DolphinPod;
  private readonly whale: HumpbackWhale;
  private stop: AboutStop = "arrival";

  constructor(options: SalvadorSceneOptions) {
    const { time, isCompact, textFontFamily, photo, resumePages } = options;
    const { pixelScale } = this;
    const uniforms = createSalvadorUniforms(time);
    const puffTexture = createCloudPuffTexture();
    const symbolOptions = { time, pixelScale, isCompact, fontFamily: textFontFamily };

    this.uniforms = uniforms;
    this.prefersReducedMotion = options.prefersReducedMotion;
    this.clouds = new CloudLayer(uniforms, puffTexture, isCompact);
    this.shootingStars = new ShootingStars(time, uniforms.uDawn);
    this.lighthouse = new Lighthouse(uniforms, isCompact);
    this.portrait = new Portrait(uniforms, pixelScale, photo, isCompact);
    this.resume = new ResumePages(uniforms, pixelScale, resumePages, isCompact);
    this.strengths = {
      "cloud-first": new StrengthDisplay(
        new CloudSymbol(symbolOptions, puffTexture),
        { heading: -67.6, elevation: 17.4, narrowScale: 0.8, narrowDrop: 0 },
        0,
      ),
      "attention-to-detail": new StrengthDisplay(
        new EyeSymbol(symbolOptions),
        { heading: -104, elevation: 15.6, narrowScale: 1, narrowDrop: 0 },
        1,
      ),
      "agile-culture": new StrengthDisplay(
        new KanbanSymbol(symbolOptions),
        { heading: -142, elevation: 16.2, narrowScale: 0.8, narrowDrop: 2.6 },
        2,
      ),
    };
    this.distantBoat = new Sailboat(uniforms);
    this.distantBoat.object.position.set(-15, 0, -24);
    this.distantBoat.object.rotation.y = 0.5;
    this.distantBoat.object.scale.setScalar(0.95);
    this.fishingBoat = new Sailboat(uniforms);
    this.fishingBoat.object.scale.setScalar(1.12);
    this.fishing = new FishingScene(uniforms, this.fishingBoat);
    this.dolphins = new DolphinPod(uniforms, pixelScale, isCompact);
    this.whale = new HumpbackWhale(uniforms, pixelScale, isCompact);

    this.scene.add(
      this.clouds.object,
      this.shootingStars.object,
      this.dolphins.object,
      this.whale.object,
      this.fishing.object,
      ...Object.values(this.strengths).map(({ object }) => object),
      createSeagulls(
        uniforms,
        placeAround(DAWN_HEADING - 9, 0, 30).setY(0),
        toCompassDirection(DAWN_HEADING + 90),
      ),
      createSea(uniforms, isCompact),
      createSkyDome(uniforms),
      this.lighthouse.object,
      createCoast(uniforms, pixelScale, isCompact),
      this.portrait.object,
      this.resume.object,
      this.distantBoat.object,
      this.fishingBoat.object,
    );
  }

  get camera() {
    return this.view.camera;
  }

  get skyRotation() {
    return this.view.skyRotation;
  }

  /** De 0, noite, a 1, amanhecer. */
  get dawn(): number {
    return this.uniforms.uDawn.value;
  }

  /** Desce das nuvens até a primeira parada. A cidade se acende durante a chegada. */
  enter(stop: AboutStop, seconds: number): void {
    this.stop = stop;
    this.uniforms.uDawn.value = 0;
    this.uniforms.uCityLights.value = 0;
    this.portrait.reset();
    this.resume.reset();
    Object.values(this.strengths).forEach((display) => display.reset());
    this.view.enter(stop, seconds, !this.prefersReducedMotion);
  }

  showStop(stop: AboutStop, seconds: number): void {
    this.stop = stop;
    this.view.flyTo(stop, seconds);
  }

  depart(seconds: number): void {
    this.view.depart(seconds);
  }

  /** `pointer` é a posição suavizada do ponteiro, de -1 a 1. O relógio da cena avança por fora. */
  update(frame: FrameContext, pointer: { x: number; y: number }): void {
    this.pixelScale.value = frame.pixelScale;
    this.view.update(frame, this.uniforms.uTime.value, pointer);
    const sceneFrame: FrameContext = { ...frame, camera: this.view.camera };
    this.uniforms.uCameraPosition.value.copy(this.view.camera.position);

    this.updateLight(frame);
    this.lighthouse.update(sceneFrame);
    this.updateFigures(sceneFrame, pointer);
    this.updateBoats(sceneFrame);
    this.updateSeaLife(sceneFrame);
    this.clouds.update(this.view.camera.position.y);
    this.shootingStars.update(
      sceneFrame,
      this.view.currentPose,
      this.isNearSurface && !frame.prefersReducedMotion && this.view.flightCompletion >= 0.5,
    );
  }

  private get isNearSurface(): boolean {
    return this.view.camera.position.y < SURFACE_ALTITUDE;
  }

  /** A parada está escolhida e a visita não está indo embora. */
  private isAt(stop: AboutStop): boolean {
    return this.stop === stop && !this.view.isDeparting;
  }

  private updateLight({ deltaSeconds, prefersReducedMotion }: FrameContext): void {
    const { uDawn, uSeaHeight, uCityLights } = this.uniforms;
    const dawnSpeed = prefersReducedMotion ? 5 : 0.5;
    const seaHeight = this.stop === "goal" ? DAWN_SEA : CALM_SEA;
    uDawn.value +=
      (Number(this.isAt("goal")) - uDawn.value) * (1 - Math.exp(-deltaSeconds * dawnSpeed));
    uSeaHeight.value += (seaHeight - uSeaHeight.value) * (1 - Math.exp(-deltaSeconds * 0.5));
    uCityLights.value = clamp(uCityLights.value + deltaSeconds * (prefersReducedMotion ? 2 : 0.2));
  }

  private updateFigures(frame: FrameContext, pointer: { x: number; y: number }): void {
    const { flightCompletion } = this.view;
    const getFormationView = (stop: AboutStop) => ({
      isAwaited: this.isAt(stop),
      isForming: this.isAt(stop) && flightCompletion > FORMATION_START,
    });
    this.portrait.update(frame, getFormationView("portrait"));
    const symbolFrame = { ...frame, pointer, time: this.uniforms.uTime.value };
    for (const [stop, display] of Object.entries(this.strengths)) {
      display.update(symbolFrame, getFormationView(stop as AboutStop));
    }
    this.resume.update(frame, this.isAt("goal") && flightCompletion > 0.45);
  }

  private updateBoats(frame: FrameContext): void {
    const { deltaSeconds, viewport, prefersReducedMotion } = frame;
    const { uTime, uBoat, uDawn } = this.uniforms;
    const boat = this.fishingBoat.object;
    const course = toCompassDirection(DAWN_HEADING - 90);
    const drift = prefersReducedMotion
      ? 0
      : Math.sin(uTime.value * 0.075) * (viewport.isNarrow ? 0.3 : 0.55);
    const anchorage = viewport.isNarrow
      ? placeAround(DAWN_HEADING - 9, 0, 25)
      : placeAround(DAWN_HEADING - 13.3, 0, 19);
    boat.position.copy(anchorage).addScaledVector(course, drift).setY(0);
    boat.rotation.y = Math.atan2(-course.z, course.x) - 0.3;
    uBoat.value.set(
      boat.position.x,
      boat.position.z,
      Math.cos(boat.rotation.y),
      -Math.sin(boat.rotation.y),
    );

    this.distantBoat.rideWaves(deltaSeconds);
    this.fishingBoat.rideWaves(deltaSeconds);
    this.fishing.object.visible = this.isAt("goal") || uDawn.value > 0.1;
    if (this.fishing.object.visible) this.fishing.update(frame);
  }

  private updateSeaLife({ deltaSeconds, viewport, prefersReducedMotion }: FrameContext): void {
    const { stop } = this;
    const { flightCompletion, isDeparting } = this.view;
    const hasSeaView = stop === "arrival" || stop === "goal";
    const isVisible = this.isNearSurface && (hasSeaView || flightCompletion < 0.6);
    this.dolphins.object.visible = isVisible;
    if (!isVisible) {
      this.whale.object.visible = false;
      return;
    }
    const isActive = !isDeparting && !prefersReducedMotion && flightCompletion > 0.62;
    this.dolphins.update(deltaSeconds, hasSeaView && isActive, (leap) =>
      getDolphinPath(stop === "goal" ? "goal" : "arrival", leap, viewport.isNarrow),
    );
    const canShowWhale = stop === "goal" && isActive && !viewport.isNarrow;
    this.whale.update(deltaSeconds, canShowWhale ? whalePath : null);
  }
}
