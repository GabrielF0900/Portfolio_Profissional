import {
  LinearSRGBColorSpace,
  Scene,
  WebGLRenderer,
  type CubeTexture,
  type Object3D,
  type Texture,
} from "three";
import { loadSalvadorScene, type SalvadorScene } from "@/modules/about/scene";
import type { BlackHoleScene } from "@/modules/black-hole/scene";
import { loadCertificationConstellation } from "@/modules/certifications/scene";
import type { ContactStop } from "@/modules/contact";
import { loadContactOrbit, type ContactOrbit } from "@/modules/contact/scene";
import { loadExperienceRoute } from "@/modules/experience/scene";
import { Narrator, narrations, type CaptionState } from "@/modules/guide";
import { Nimba } from "@/modules/guide/scene";
import { OpeningScene } from "@/modules/opening/scene";
import { loadProjectAtlas } from "@/modules/projects/scene";
import { DescentEffects, SpaceScene } from "@/modules/space/scene";
import type { TechnologyStop } from "@/modules/technologies";
import { DatacenterScene } from "@/modules/technologies/scene";
import { SoundEngine } from "@/shared/audio/SoundEngine";
import { clamp, smootherStep } from "@/shared/math/interpolation";
import type { Store } from "@/shared/state/create-store";
import type { GeographicPoint } from "@/shared/three/geographic-coordinates";
import type { FrameContext, Viewport } from "@/shared/three/frame-context";
import { createNoiseTexture } from "@/shared/three/noise-texture";
import type { SectionCameraView } from "@/shared/three/section-camera-view";
import { loadImage } from "@/shared/three/texture-loader";
import { Timeline } from "@/shared/time/Timeline";
import { JourneyDirector } from "../../application/JourneyDirector";
import {
  hasNimbaInCorner,
  isOrbitalPhase,
  orbitalPhases,
  type JourneyPhase,
  type JourneyState,
} from "../../application/journey-state";
import type { ContactStage, DatacenterStage } from "../../application/ports";
import type { JourneyPlace } from "../../application/SurfaceTravel";
import type { CameraPoseId } from "../../domain/camera-pose";
import { aboutTourData } from "../../infrastructure/about-tour-data";
import { certificationsTourData } from "../../infrastructure/certifications-tour-data";
import { contactTourData } from "../../infrastructure/contact-tour-data";
import { experienceTourData } from "../../infrastructure/experience-tour-data";
import { projectsTourData } from "../../infrastructure/projects-tour-data";
import { SALVADOR, SAO_PAULO, type Place } from "../../infrastructure/places-data";
import { technologiesTourData } from "../../infrastructure/technologies-tour-data";
import { AdaptiveQuality } from "./AdaptiveQuality";
import { DetailHotspots } from "./DetailHotspots";
import { LoadingTracker } from "./LoadingTracker";
import { getMoonPlacement, getPlanetPlacement } from "./moon-placements";
import { OrbitalSections } from "./OrbitalSections";
import { OrbitCamera } from "./OrbitCamera";
import { PlanetDepartureView } from "./PlanetDepartureView";
import { connectPointerControls } from "./PointerControls";
import { SceneLabels, type LocationLabel, type SceneLabelElements } from "./SceneLabels";
import { connectSectionGestures } from "./SectionGestures";

export interface JourneySceneOptions {
  canvas: HTMLCanvasElement;
  /** Área da viagem inteira, com os painéis por cima da cena. */
  surface: HTMLElement;
  labels: SceneLabelElements;
  /** Botões que acompanham os objetos clicáveis, pelo identificador do detalhe. */
  hotspots: ReadonlyMap<string, HTMLElement>;
  journey: Store<JourneyState>;
  captions: Store<CaptionState>;
  fonts: { code: string; text: string; display: string };
}

const NARROW_ASPECT = 0.9;
const COMPACT_SCREEN_SIZE = 560;
const LONGEST_SIMULATED_FRAME = 0.05;
const RESIZE_DELAY = 120;
const SHADER_COMPILE_TIMEOUT = 12_000;
/** Intervalo entre as conferências de que a tela está calma. */
const CALM_CHECK_INTERVAL = 150;
/**
 * Fontes, imagens, 4 canais de ruído, partículas, céu, 4 texturas do planeta, Salvador,
 * Experiência, Certificações, Projetos, Contato, datacenter e shaders.
 */
const LOADING_STEPS = 19;

function readViewport(): Viewport {
  const { innerWidth: width, innerHeight: height } = window;
  const aspect = width / height;
  return { width, height, aspect, isNarrow: aspect < NARROW_ASPECT };
}

function createRenderer(canvas: HTMLCanvasElement): WebGLRenderer {
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.outputColorSpace = LinearSRGBColorSpace;
  renderer.setClearColor(0x000000, 1);
  renderer.autoClear = false;
  return renderer;
}

/** Centro do trecho de nuvens baixas em cada fase. */
const BRAZIL: GeographicPoint = { latitude: 2, longitude: -48 };
const lowCloudsCenters: Partial<Record<JourneyPhase, GeographicPoint>> = {
  certifications: { latitude: 2, longitude: 8 },
  "sao-paulo": { latitude: -32, longitude: -47 },
};

/** Voos do espaço até uma cidade. */
const isApproachingPhase = (phase: JourneyPhase) =>
  phase === "salvador" || phase === "sao-paulo";

const wait = (milliseconds: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, milliseconds));

/** Monta a cena, liga os módulos à condução da viagem e desenha cada quadro. */
export class JourneyScene {
  readonly director: JourneyDirector;
  private readonly renderer: WebGLRenderer;
  private readonly overlay = new Scene();
  private readonly orbitCamera: OrbitCamera;
  private readonly sound = new SoundEngine();
  private readonly timeline = new Timeline();
  private readonly narrator: Narrator;
  /** Cada lugar tem um custo diferente e guarda a própria resolução. */
  private readonly qualities: Record<JourneyPlace, AdaptiveQuality>;
  private readonly loading: LoadingTracker;
  private readonly prefersReducedMotion: boolean;
  private readonly isCompact: boolean;
  private readonly listeners = new AbortController();
  private readonly disconnectPointer: () => void;
  private readonly disconnectGestures: () => void;
  private viewport = readViewport();
  private space: SpaceScene | null = null;
  private opening: OpeningScene | null = null;
  private salvador: SalvadorScene | null = null;
  private datacenter: DatacenterScene | null = null;
  private contact: ContactOrbit | null = null;
  private readonly orbitalSections = new OrbitalSections();
  private readonly hotspots: DetailHotspots;
  private focus: { id: string | null; stopIndex: number | null } = { id: null, stopIndex: null };
  private descent: DescentEffects | null = null;
  private nimba: Nimba | null = null;
  private labels: SceneLabels | null = null;
  private blackHole: BlackHoleScene | null = null;
  private isLoadingBlackHole = false;
  private readonly planetDeparture = new PlanetDepartureView();
  private sizedPlace: JourneyPlace = "space";
  private resizeTimer = 0;
  private previousFrameTime = 0;
  private isDisposed = false;
  private isSoundPaused = false;

  constructor(private readonly options: JourneySceneOptions) {
    this.renderer = createRenderer(options.canvas);
    this.prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.isCompact = Math.min(this.viewport.width, this.viewport.height) < COMPACT_SCREEN_SIZE;
    this.loading = new LoadingTracker(LOADING_STEPS, this.prefersReducedMotion ? 0.8 : 3.2);
    this.orbitCamera = new OrbitCamera(this.viewport, this.prefersReducedMotion);
    const createQuality = (hasPlanet: boolean) =>
      new AdaptiveQuality(
        hasPlanet,
        () => this.applySize(),
        () => this.reduceDetail(),
      );
    this.qualities = {
      space: createQuality(true),
      salvador: createQuality(false),
      datacenter: createQuality(false),
    };
    this.hotspots = new DetailHotspots(options.hotspots);
    this.narrator = new Narrator(narrations, this.sound, this.timeline, options.captions);
    this.director = new JourneyDirector({
      store: options.journey,
      timeline: this.timeline,
      narrator: this.narrator,
      camera: this.orbitCamera,
      sound: this.sound,
      sky: {
        triggerSolarEruption: () => this.space?.magneticField.erupt(),
        chooseMoonPhase: (index) => this.space?.moon?.cycle.choosePhase(index),
        launchStar: () => this.blackHole?.launchStar(),
      },
      salvador: {
        enter: (stop, seconds) => this.salvador?.enter(stop, seconds),
        showStop: (stop, seconds) => this.salvador?.showStop(stop, seconds),
        depart: (seconds) => this.salvador?.depart(seconds),
      },
      aboutTour: aboutTourData,
      experience: this.orbitalSections.createStage("experience"),
      experienceTour: experienceTourData,
      certifications: this.orbitalSections.createStage("certifications"),
      certificationsTour: certificationsTourData,
      projects: this.orbitalSections.createStage("projects"),
      projectsTour: projectsTourData,
      contact: this.createContactStage(),
      contactTour: contactTourData,
      datacenter: this.createDatacenterStage(),
      technologiesTour: technologiesTourData,
      prefersReducedMotion: this.prefersReducedMotion,
    });
    this.disconnectPointer = connectPointerControls({
      canvas: options.canvas,
      orbitCamera: this.orbitCamera,
      canAdvance: () => options.journey.getState().phase === "welcome",
      onAdvance: () => this.director.meetNimba(),
    });
    this.disconnectGestures = connectSectionGestures({
      surface: options.surface,
      canStep: () =>
        !options.journey.getState().isMenuOpen && Boolean(this.director.currentVisit?.canStep),
      onStep: (direction) => this.director.currentVisit?.step(direction),
    });
    this.applySize();
    this.listenToWindow();
  }

  /** Mostra o código assim que possível e carrega o restante enquanto ele é lido. */
  async load(): Promise<void> {
    const { completeStep } = this.loading;
    await this.waitForFonts();
    await completeStep();
    const [waterMask, nightLights] = await Promise.all([
      loadImage("/textures/earth/water-mask.webp"),
      loadImage("/textures/earth/night-lights.webp"),
    ]);
    await completeStep();
    const noise = await createNoiseTexture(
      this.renderer,
      this.isCompact ? 256 : 512,
      completeStep,
    );
    if (this.isDisposed) return;

    const space = this.createScenes(noise, { waterMask, nightLights });
    await completeStep();
    requestAnimationFrame(this.startLoop);

    await space.loadSky(this.renderer, this.isCompact);
    await completeStep();
    await space.loadPlanet(this.renderer, completeStep);
    const salvador = await loadSalvadorScene(this.renderer, {
      time: space.uniforms.uTime,
      isCompact: this.isCompact,
      textFontFamily: this.options.fonts.text,
      prefersReducedMotion: this.prefersReducedMotion,
    });
    if (this.isDisposed) return;
    this.salvador = salvador;
    await completeStep();
    const orbitalScenes = await this.loadOrbitalSections(space);
    if (this.isDisposed) return;
    const datacenter = this.createDatacenter(space);
    await completeStep();
    await this.compileShaders(space);
    await completeStep();
    /* preparadas nas pausas da abertura, para nem ela nem a chegada às seções travarem */
    await this.waitForCalm();
    await space.loadExtras(this.renderer, () => this.waitForCalm());
    await this.waitForCalm();
    await this.renderer.compileAsync(salvador.scene, salvador.camera);
    for (const scene of orbitalScenes) {
      await this.waitForCalm();
      await this.renderer.compileAsync(scene, this.orbitCamera.camera, space.foreground);
      space.foreground.add(scene);
    }
    await this.waitForCalm();
    await this.renderer.compileAsync(datacenter.scene, datacenter.camera);
    await this.waitForCalm();
    await datacenter.prepareArrival(this.renderer);
  }

  dispose(): void {
    this.isDisposed = true;
    this.listeners.abort();
    this.disconnectPointer();
    this.disconnectGestures();
    this.sound.dispose();
    this.space?.dispose();
    this.datacenter?.dispose();
    this.blackHole?.dispose();
    this.renderer.dispose();
  }

  /** Destaca na cena o objeto apontado pela pessoa. */
  focusDetail(id: string | null): void {
    this.focus = { id, stopIndex: this.options.journey.getState().stopIndex };
  }

  playTap(): void {
    this.sound.playTap();
  }

  private createScenes(
    noise: Texture,
    planetMaps: { waterMask: HTMLImageElement; nightLights: HTMLImageElement },
  ): SpaceScene {
    const space = new SpaceScene(noise, this.isCompact, SALVADOR);
    space.magneticField.onEruption = () => this.sound.playSolarEruption();
    const opening = new OpeningScene({
      spaceUniforms: { ...space.uniforms },
      planetMaps,
      viewport: this.viewport,
      codeFontFamily: this.options.fonts.code,
      isCompact: this.isCompact,
    });
    space.foreground.add(opening.particles.object, opening.namePlate.object);
    this.nimba = new Nimba(space.uniforms.uTime, this.isCompact);
    this.descent = new DescentEffects(space.uniforms.uTime);
    this.overlay.add(this.descent.object, this.nimba.object);

    this.labels = new SceneLabels(this.options.labels, space);
    this.opening = opening;
    this.space = space;
    this.applySize();
    return space;
  }

  private createDatacenter(space: SpaceScene): DatacenterScene {
    const { fonts } = this.options;
    this.datacenter = new DatacenterScene({
      time: space.uniforms.uTime,
      noise: space.uniforms.uNoise,
      isCompact: this.isCompact,
      textFontFamily: fonts.text,
      displayFontFamily: fonts.display,
    });
    return this.datacenter;
  }

  /** O datacenter só existe depois do carregamento, e a condução da viagem já conta com ele. */
  private createDatacenterStage(): DatacenterStage<TechnologyStop> {
    const getScene = () => this.datacenter;
    return {
      get isArrivalReady() {
        return getScene()?.isArrivalReady ?? false;
      },
      arrive: (seconds) => getScene()?.arrive(seconds),
      skipArrival: () => getScene()?.skipArrival(),
      launch: (seconds) => getScene()?.launch(seconds),
      enter: (stop, seconds) => getScene()?.enter(stop, seconds),
      showStop: (stop, seconds) => getScene()?.showStop(stop, seconds),
      depart: (seconds) => getScene()?.depart(seconds),
    };
  }

  private createContactStage(): ContactStage<ContactStop> {
    return {
      ...this.orbitalSections.createStage<ContactStop>("contact"),
      lightLaunchTrail: () => this.contact?.lightLaunchTrail(),
    };
  }

  /** Monta as seções em volta do planeta e devolve o que cada uma acrescenta à cena. */
  private async loadOrbitalSections(space: SpaceScene): Promise<Object3D[]> {
    const options = {
      uniforms: space.uniforms,
      isCompact: this.isCompact,
      fontFamily: this.options.fonts.text,
    };
    const loaders = {
      experience: loadExperienceRoute,
      certifications: loadCertificationConstellation,
      projects: loadProjectAtlas,
      contact: async (...parameters: Parameters<typeof loadContactOrbit>) => {
        this.contact = await loadContactOrbit(...parameters);
        return this.contact;
      },
    };
    const scenes: Object3D[] = [];
    for (const phase of orbitalPhases) {
      const section = await loaders[phase](this.renderer, options);
      this.orbitalSections.add(phase, section);
      scenes.push(section.object);
      await this.loading.completeStep();
    }
    return scenes;
  }

  /** Sem as fontes, os textos da cena aparecem nas fontes do sistema. */
  private async waitForFonts(): Promise<void> {
    const { code, text, display } = this.options.fonts;
    const fonts = Promise.all([
      document.fonts.load(`500 16px ${code}`),
      document.fonts.load(`700 16px ${text}`),
      document.fonts.load(`400 16px ${display}`),
    ]);
    await Promise.race([fonts.catch(() => undefined), wait(1500)]);
  }

  /** Espera as partículas terminarem de formar o nome ou o planeta. */
  private async waitForCalm(): Promise<void> {
    const isBusy = () => {
      const { phase, isReady } = this.options.journey.getState();
      return phase === "forming" || !isReady;
    };
    while (!this.isDisposed && isBusy()) await wait(CALM_CHECK_INTERVAL);
  }

  /** Uma placa de vídeo lenta não segura a abertura além do tempo máximo. */
  private async compileShaders(space: SpaceScene): Promise<void> {
    const { camera } = this.orbitCamera;
    const compilation = Promise.all([
      this.renderer.compileAsync(space.background, camera),
      this.renderer.compileAsync(space.foreground, camera),
      ...space.heavyScenes.map((scene) => this.renderer.compileAsync(scene, camera)),
      this.renderer.compileAsync(this.overlay, camera),
    ]);
    await Promise.race([compilation, wait(SHADER_COMPILE_TIMEOUT)]);
  }

  private startLoop = (time: number): void => {
    this.previousFrameTime = time;
    this.renderFrame(time);
  };

  private renderFrame = (time: number): void => {
    if (this.isDisposed) return;
    requestAnimationFrame(this.renderFrame);
    const frameSeconds = (time - this.previousFrameTime) / 1000;
    this.previousFrameTime = time;
    if (this.isPaused) return;

    this.update(Math.min(LONGEST_SIMULATED_FRAME, frameSeconds));
    this.draw();
    if (this.sizedPlace !== this.place) this.applySize();
    if (this.options.journey.getState().hasDeparted) this.quality.measure(frameSeconds);
  };

  private update(deltaSeconds: number): void {
    this.timeline.advance(deltaSeconds);
    this.narrator.update();
    const frame: FrameContext = {
      deltaSeconds,
      camera: this.orbitCamera.camera,
      viewport: this.viewport,
      pixelScale: this.pixelScale,
      prefersReducedMotion: this.prefersReducedMotion,
    };
    this.orbitalSections.update(frame, {
      pointer: this.orbitCamera.pointerPosition,
      focusedDetail: this.focusedDetail,
    });
    this.updateBlackHole(frame);
    this.orbitCamera.update(deltaSeconds, this.cameraViews);
    this.updateOpening(frame);
    if (this.place === "salvador") this.updateSalvador(frame);
    else if (this.place === "datacenter") this.updateDatacenter(frame);
    else this.updateSpace(frame);
    this.updateOverlay(frame);
    this.updateHotspots(frame);
    this.options.journey.setState({ displayedDetail: this.orbitalSections.displayedDetail });
  }

  /** O buraco negro só é baixado e montado quando alguém decide ir até ele. */
  private async loadBlackHole(nebulaeMap: CubeTexture): Promise<void> {
    if (this.isLoadingBlackHole) return;
    this.isLoadingBlackHole = true;
    const { BlackHoleScene: Scenery } = await import("@/modules/black-hole/scene");
    if (this.isDisposed) return;
    const blackHole = new Scenery(this.renderer, nebulaeMap, this.isCompact);
    await this.renderer.compileAsync(blackHole.scene, blackHole.camera);
    this.blackHole = blackHole;
  }

  private updateBlackHole(frame: FrameContext): void {
    const { orbitCamera, blackHole } = this;
    const { isAtBlackHole } = this.options.journey.getState();
    if (!blackHole) {
      const nebulaeMap = this.space?.nebulaeMap;
      if (isAtBlackHole && nebulaeMap) void this.loadBlackHole(nebulaeMap);
      return;
    }
    blackHole.update(frame, {
      isVisiting: isAtBlackHole,
      rotation: orbitCamera.manualRotation,
      pointer: orbitCamera.pointerPosition,
    });
    this.planetDeparture.update(
      blackHole.departure,
      orbitCamera.camera.position,
      orbitCamera.sunPosition,
    );
  }

  private updateOpening(frame: FrameContext): void {
    const { journey } = this.options;
    const { secondsSinceDeparture } = this.director;
    const loadingProgress =
      secondsSinceDeparture === null ? this.loading.update(frame.deltaSeconds) : 1;
    this.opening?.update(
      frame,
      { loadingProgress, secondsSinceDeparture },
      this.orbitCamera.centerOffset,
    );
    journey.setState({
      loadingPercentage: Math.round(loadingProgress * 100),
      isReady: this.opening?.isNameFormed ?? false,
    });
  }

  private updateSpace(frame: FrameContext): void {
    const { space, orbitCamera } = this;
    if (!space) return;
    const { phase, chosenPlanet, isFollowingStation, isAtBlackHole } =
      this.options.journey.getState();
    const isAwayFromPlanet = isFollowingStation || isAtBlackHole || this.planetDeparture.presence > 0.05;
    const seconds = this.director.secondsSinceDeparture ?? -Infinity;
    const planetVisibility = this.prefersReducedMotion
      ? smootherStep((seconds - 0.2) / 0.6)
      : smootherStep((seconds - 3.5) / 2.6);
    const hasPlanetFormed = planetVisibility > 0.95;
    const isInOrbitalSection = isOrbitalPhase(phase);
    const isAtSectionOverview = this.orbitalSections.isShowingOverview(phase);
    const location = this.getMarkedLocation(phase === "experience" && isAtSectionOverview);
    const isExploring =
      phase === "exploring" && !isAwayFromPlanet && orbitCamera.flightCompletion > 0.6;
    const isMoonInView = isInOrbitalSection
      ? isAtSectionOverview
      : !isAwayFromPlanet && orbitCamera.flightCompletion > 0.55;

    space.update(frame, {
      planetVisibility,
      starsIntensity: smootherStep(seconds / 3),
      skyIntensity: smootherStep((seconds - 1.2) / 4.5),
      sun: orbitCamera.sunPosition,
      skyRotation: orbitCamera.skyRotation,
      verticalShift: -orbitCamera.centerOffset.y,
      lowCloudsIntensity: 1 - 0.12 * this.orbitalSections.presence,
      lowCloudsCenter: lowCloudsCenters[phase] ?? BRAZIL,
      showsComets:
        !isApproachingPhase(phase) && !isInOrbitalSection && !isAwayFromPlanet && planetVisibility > 0.6,
      satellitesOpacity: planetVisibility > 0.6 ? this.satellitesOpacity : 0,
      markedLocation: location?.place ?? null,
      /* no Contato, nada passa na frente da rede, do nome e do Sol */
      showsRocks: hasPlanetFormed && phase !== "contact" && !isAtBlackHole,
      isExploring,
      sunSetting: this.director.isAtFarewell ? "horizon" : isExploring ? "corner" : null,
      moonPlacement:
        hasPlanetFormed && isMoonInView ? getMoonPlacement(phase, frame.viewport.isNarrow) : null,
      chosenPlanet: isExploring ? chosenPlanet : null,
      planetPlacement: getPlanetPlacement(frame.viewport.isNarrow, chosenPlanet === "saturn"),
      showsDistantPlanets: hasPlanetFormed && !this.director.isAtFarewell && !isAtBlackHole,
      isFollowingStation,
      pointer: orbitCamera.pointerPosition,
    });
    this.labels?.update(
      frame,
      location && !(isInOrbitalSection && frame.viewport.isNarrow)
        ? { name: location.place.name, position: location.labelPosition }
        : null,
      {
        showsStation: isExploring || phase === "welcome",
        eventHorizon: isAtBlackHole ? (this.blackHole?.shadowAnchor ?? null) : null,
      },
    );
    if (space.moon) {
      this.options.journey.setState({ moonPhaseIndex: space.moon.cycle.phaseIndex });
    }
  }

  /** Cidade com o ponto de luz aceso, ou null. */
  private getMarkedLocation(
    isRouteInView: boolean,
  ): { place: Place; labelPosition: LocationLabel["position"] } | null {
    const { destination, flightCompletion } = this.orbitCamera;
    if (isRouteInView) return { place: SALVADOR, labelPosition: "below-route" };
    const places: Partial<Record<CameraPoseId, Place>> = {
      salvador: SALVADOR,
      "sao-paulo": SAO_PAULO,
    };
    const place = places[destination];
    return place && flightCompletion > 0.45 ? { place, labelPosition: "beside-marker" } : null;
  }

  private get satellitesOpacity(): number {
    const { phase } = this.options.journey.getState();
    if (isOrbitalPhase(phase)) return 0;
    return isApproachingPhase(phase) ? 0.75 : 1;
  }

  private updateSalvador(frame: FrameContext): void {
    const { space, salvador } = this;
    if (!space || !salvador) return;
    salvador.update(frame, this.orbitCamera.pointerPosition);
    space.updateSkyFromSurface(frame, {
      skyRotation: salvador.skyRotation,
      skyIntensity: 0.95 * (1 - salvador.dawn * 0.95),
    });
    this.labels?.hideAll();
  }

  private updateDatacenter(frame: FrameContext): void {
    const { space, datacenter, orbitCamera } = this;
    if (!space || !datacenter) return;
    space.updateSkyFromSurface(frame, { skyRotation: orbitCamera.skyRotation, skyIntensity: 0 });
    datacenter.update(frame, {
      pointer: orbitCamera.pointerPosition,
      focusedDetail: this.focusedDetail,
    });
    this.labels?.hideAll();
  }

  /** Objetos clicáveis do lugar em cena. */
  private updateHotspots(frame: FrameContext): void {
    if (this.place === "datacenter" && this.datacenter) {
      const { camera, detailTargets } = this.datacenter;
      this.hotspots.update({ ...frame, camera }, detailTargets);
    } else {
      this.hotspots.update(frame, this.orbitalSections.detailTargets);
    }
  }

  /** Nuvens da descida e Nimba, sempre à frente da cena. */
  private updateOverlay(frame: FrameContext): void {
    const isDescending = ["descent", "sao-paulo-descent"].includes(this.orbitCamera.destination);
    const isOnSurface = this.place !== "space";
    this.descent?.update(frame, {
      isDescending: isDescending && !isOnSurface,
      distance: this.orbitCamera.camera.position.length(),
      isVeiled: this.director.isVeiled,
    });
    const { phase } = this.options.journey.getState();
    this.nimba?.update(frame, {
      isPresent: this.director.isNimbaPresent,
      isInCorner: hasNimbaInCorner(phase),
      isDocked: isDescending || isOnSurface || isOrbitalPhase(phase),
      isCentered: this.director.isAtFarewell,
      dimming: this.place === "salvador" ? clamp(this.salvador?.dawn ?? 0) : 0,
      shape: this.director.isAtFarewell ? "cloud" : this.director.nimbaShape,
      voiceLevel: this.narrator.voiceLevel,
    });
  }

  private draw(): void {
    const { renderer, space, overlay, nimba, descent } = this;
    if (!space) return;
    const orbit = { scene: space.foreground, camera: this.orbitCamera.camera };
    const { scene, camera } = this.surfaceScene ?? orbit;
    if (this.place === "space" && !this.blackHole?.isCovering) space.prepareFrame(renderer, orbit.camera);
    if (this.place === "datacenter") this.datacenter?.prepareFrame(renderer);
    renderer.clear();
    if (!this.blackHole?.isCovering) {
      if (space.background.visible) renderer.render(space.background, camera);
      renderer.render(scene, camera);
    }
    if (this.blackHole?.isVisible) {
      renderer.clearDepth();
      renderer.render(this.blackHole.scene, this.blackHole.camera);
    }
    if (!nimba?.object.visible && !descent?.isVisible) return;
    renderer.clearDepth();
    renderer.render(overlay, orbit.camera);
  }

  /** Câmeras em cena, da primeira para a última. A da estação fica por cima das seções. */
  private get cameraViews(): readonly SectionCameraView[] {
    const { cameraViews } = this.orbitalSections;
    const stationView = this.space?.station?.cameraView;
    const flights = [stationView, this.planetDeparture].filter((view) => view && view.presence > 0);
    return [...cameraViews, ...(flights as SectionCameraView[])];
  }

  /** O destaque vale só na parada em que foi feito. */
  private get focusedDetail(): string | null {
    const { id, stopIndex } = this.focus;
    return stopIndex === this.options.journey.getState().stopIndex ? id : null;
  }

  private get surfaceScene(): SalvadorScene | DatacenterScene | null {
    if (this.place === "space") return null;
    return this.place === "salvador" ? this.salvador : this.datacenter;
  }

  private get place(): JourneyPlace {
    return this.director.place;
  }

  private get quality(): AdaptiveQuality {
    return this.qualities[this.place];
  }

  private get pixelScale(): number {
    const scale = (this.viewport.height * this.quality.level.screenRatio) / 900;
    return Math.max(0.8, scale) * (this.isCompact ? 0.9 : 1);
  }

  private applySize(): void {
    const { screenRatio, planetShare } = this.quality.level;
    const { width, height } = this.viewport;
    this.sizedPlace = this.place;
    this.renderer.setPixelRatio(screenRatio);
    this.renderer.setSize(width, height, false);
    const { width: canvasWidth, height: canvasHeight } = this.options.canvas;
    this.space?.setSize(canvasWidth, canvasHeight, planetShare);
  }

  private reduceDetail(): void {
    this.space?.reduceDetail();
    this.nimba?.reduceDetail();
  }

  private get isPaused(): boolean {
    return document.hidden || this.options.journey.getState().textVersionSection !== null;
  }

  /** O som para junto com a cena quando a aba fica escondida ou o texto é aberto. */
  private syncSoundWithPage = (): void => {
    if (this.isPaused === this.isSoundPaused) return;
    this.isSoundPaused = this.isPaused;
    this.sound.setPaused(this.isPaused);
  };

  private listenToWindow(): void {
    const { signal } = this.listeners;
    window.addEventListener(
      "resize",
      () => {
        window.clearTimeout(this.resizeTimer);
        this.resizeTimer = window.setTimeout(() => this.resize(), RESIZE_DELAY);
      },
      { signal },
    );
    document.addEventListener("visibilitychange", this.syncSoundWithPage, { signal });
    signal.addEventListener("abort", this.options.journey.subscribe(this.syncSoundWithPage));
  }

  private resize(): void {
    if (this.isDisposed) return;
    this.viewport = readViewport();
    this.orbitCamera.resize(this.viewport);
    if (!this.options.journey.getState().hasDeparted) this.opening?.resize(this.viewport);
    this.applySize();
  }
}
