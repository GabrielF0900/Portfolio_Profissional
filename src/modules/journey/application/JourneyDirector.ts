import type { AboutStop } from "@/modules/about";
import type { CertificationStop } from "@/modules/certifications";
import type { ContactStop } from "@/modules/contact";
import type { ExperienceStop } from "@/modules/experience";
import { narrations, type NarrationId, type Narrator, type NimbaShape } from "@/modules/guide";
import type { ProjectStop } from "@/modules/projects";
import type { PlanetId } from "@/modules/space";
import type { TechnologyStop } from "@/modules/technologies";
import { DEFAULT_SOUND_LEVELS, type SoundChannel } from "@/shared/audio/sound-levels";
import type { Store } from "@/shared/state/create-store";
import type { ScheduledAction, Timeline } from "@/shared/time/Timeline";
import type { CameraPoseId } from "../domain/camera-pose";
import type { SectionTour } from "../domain/section-tour";
import {
  hasNimbaInCorner,
  isOrbitalPhase,
  orbitalPhases,
  type JourneyPhase,
  type JourneyState,
  type OpenDetail,
  type OrbitalPhase,
} from "./journey-state";
import type {
  ContactStage,
  DatacenterStage,
  JourneyCamera,
  JourneySky,
  JourneySound,
  OrbitalStage,
  SectionStage,
} from "./ports";
import { SectionVisit, type SectionVisitControls } from "./SectionVisit";
import { SurfaceTravel, type JourneyPlace } from "./SurfaceTravel";

export interface JourneyDirectorDependencies {
  store: Store<JourneyState>;
  timeline: Timeline;
  narrator: Narrator;
  camera: JourneyCamera;
  sound: JourneySound;
  sky: JourneySky;
  salvador: SectionStage<AboutStop>;
  aboutTour: SectionTour<AboutStop, NarrationId>;
  experience: OrbitalStage<ExperienceStop>;
  experienceTour: SectionTour<ExperienceStop, NarrationId>;
  certifications: OrbitalStage<CertificationStop>;
  certificationsTour: SectionTour<CertificationStop, NarrationId>;
  projects: OrbitalStage<ProjectStop>;
  projectsTour: SectionTour<ProjectStop, NarrationId>;
  contact: ContactStage<ContactStop>;
  contactTour: SectionTour<ContactStop, NarrationId>;
  datacenter: DatacenterStage<TechnologyStop>;
  technologiesTour: SectionTour<TechnologyStop, NarrationId>;
  prefersReducedMotion: boolean;
}

const SEA_RECORDING_URL = "/audio/ambience/sea-waves.mp3";
const narrationUrls = Object.fromEntries(
  Object.entries(narrations).map(([id, { audioUrl }]) => [id, audioUrl]),
);

/** Tempo da câmera para voltar de uma seção em órbita ao planeta inteiro. */
const SECTION_DEPARTURE_SECONDS = 5;
/** Depois de fechar um detalhe, o mesmo gesto não muda de parada. */
const DETAIL_CLOSING_SECONDS = 0.6;
/** A fala começa na aproximação, para a parte da estrela chegar na hora em que ela se estica. */
const BLACK_HOLE_APPROACH_SECONDS = 5.6;
/** Do céu de São Paulo até o corredor de servidores, sem cortes. */
const CITY_FLIGHT_SECONDS = 21;
/** Do núcleo de luz até o espaço, pela fibra óptica. */
const FIBER_FLIGHT_SECONDS = 17;

/** Conduz a viagem: decide o que acontece, em que ordem e quando. */
export class JourneyDirector {
  nimbaShape: NimbaShape = "spiral";
  isNimbaPresent = false;
  private readonly surface: SurfaceTravel;
  private readonly aboutVisit: SectionVisit<AboutStop>;
  private readonly technologiesVisit: SectionVisit<TechnologyStop>;
  private readonly orbitalVisits: Readonly<Record<OrbitalPhase, SectionVisitControls>>;
  private departureTime: number | null = null;
  private blackHolePresentation: ScheduledAction | null = null;
  private hasPresentedSky = false;

  constructor(private readonly deps: JourneyDirectorDependencies) {
    const { salvador, datacenter } = deps;
    this.surface = new SurfaceTravel({ ...deps, stages: { salvador, datacenter } });
    this.aboutVisit = new SectionVisit(
      {
        tour: deps.aboutTour,
        stage: deps.salvador,
        onComplete: () => this.startOrbitalSection("experience"),
      },
      deps,
    );
    this.orbitalVisits = {
      experience: new SectionVisit(
        {
          tour: deps.experienceTour,
          stage: deps.experience,
          onComplete: () => this.startOrbitalSection("certifications"),
        },
        deps,
      ),
      certifications: new SectionVisit(
        {
          tour: deps.certificationsTour,
          stage: deps.certifications,
          onComplete: () => this.startOrbitalSection("projects"),
        },
        deps,
      ),
      projects: new SectionVisit(
        {
          tour: deps.projectsTour,
          stage: deps.projects,
          onComplete: () => this.startTechnologies(),
        },
        deps,
      ),
      contact: new SectionVisit({ tour: deps.contactTour, stage: deps.contact }, deps),
    };
    this.technologiesVisit = new SectionVisit(
      {
        tour: deps.technologiesTour,
        stage: datacenter,
        onComplete: () => this.startContact(),
      },
      deps,
    );
  }

  get place(): JourneyPlace {
    return this.surface.place;
  }

  /** Nuvens cobrem a tela enquanto a cena muda. */
  get isVeiled(): boolean {
    return this.surface.isVeiled;
  }

  /** Última parada da viagem, com o nome nas estrelas e a Nimba no centro. */
  get isAtFarewell(): boolean {
    const { store, contactTour } = this.deps;
    const { phase, stopIndex } = store.getState();
    return phase === "contact" && stopIndex === contactTour.stops.length - 1;
  }

  /** Visita da seção em cena, ou null fora das seções. */
  get currentVisit(): SectionVisitControls | null {
    const visits: Partial<Record<JourneyPhase, SectionVisitControls>> = {
      about: this.aboutVisit,
      technologies: this.technologiesVisit,
      ...this.orbitalVisits,
    };
    return visits[this.deps.store.getState().phase] ?? null;
  }

  get secondsSinceDeparture(): number | null {
    return this.departureTime === null ? null : this.deps.timeline.time - this.departureTime;
  }

  depart(): void {
    const { store, timeline, sound } = this.deps;
    const { isReady, hasDeparted, isSoundEnabled, soundLevels } = store.getState();
    if (!isReady || hasDeparted) return;

    this.departureTime = timeline.time;
    sound.setLevels(soundLevels);
    sound.setEnabled(isSoundEnabled);
    sound.start();
    void sound.preloadRecordings(narrationUrls);
    void sound.loadSeaRecording(SEA_RECORDING_URL);

    store.setState({ phase: "forming", hasDeparted: true, panel: null });
    this.flyTo("welcome", 6.4);
    timeline.after(this.pace(4.9, 0.8), () =>
      store.setState({ panel: "welcome", isHeaderVisible: true }),
    );
    timeline.after(6, () => store.setState({ phase: "welcome" }));
    timeline.after(this.pace(12.5, 7), () => this.meetNimba());
  }

  meetNimba(): void {
    const { store, timeline, sound } = this.deps;
    const { phase } = store.getState();
    if (phase !== "forming" && phase !== "welcome") return;

    this.beginScene();
    store.setState({ phase: "introduction" });
    this.travelTo("introduction", 5.6);
    if (!store.getState().isNimbaEnabled) {
      timeline.after(this.pace(3.2, 0.8), () => this.askHowToVisit());
      return;
    }
    timeline.after(1.7, () => {
      this.isNimbaPresent = true;
      sound.playGuideArrival();
    });
    timeline.after(3.2, () => {
      store.setState({ canSkipIntroduction: true });
      this.introduceNimba();
    });
  }

  skipIntroduction(): void {
    this.deps.sound.playTap();
    this.askHowToVisit();
  }

  /** Do espaço até a seção Sobre: Salvador vista do alto, descida pelas nuvens e chegada ao mar. */
  startGuidedTour(): void {
    const { store, timeline, narrator } = this.deps;
    if (store.getState().phase === "salvador") return;
    if (this.place === "salvador" && !this.surface.isLeaving) {
      this.aboutVisit.goTo(0);
      return;
    }
    if (this.leaveSurfaceBefore(() => this.startGuidedTour())) return;

    this.beginScene();
    store.setState({ phase: "salvador" });
    this.isNimbaPresent = store.getState().isNimbaEnabled;
    if (this.isNimbaPresent) narrator.speak("tour-accepted");
    const descentStart = this.isNimbaPresent ? 7 : 5.4;
    timeline.after(0.9, () => this.travelTo("salvador", 5.6));
    timeline.after(descentStart, () => this.travelTo("descent", 6.6));
    timeline.after(descentStart + this.pace(3.7, 0.1), () => this.coverWithClouds());
    timeline.after(descentStart + this.pace(4.8, 0.9), () => this.arriveInSalvador());
  }

  /** Sai de onde estiver e segue até uma das seções em volta do planeta. */
  startOrbitalSection(section: OrbitalPhase): void {
    if (this.leaveSurfaceBefore(() => this.startOrbitalSection(section))) return;
    const { store, camera, sound } = this.deps;
    const { phase, isNimbaEnabled } = store.getState();
    const visit = this.orbitalVisits[section];
    if (phase === section) {
      visit.goTo(0);
      return;
    }
    const flightSeconds = camera.isNearSurface ? 8 : 6;
    this.beginScene(section);
    store.setState({ phase: section });
    this.isNimbaPresent = isNimbaEnabled;
    /* de uma seção para outra, a câmera do planeta já está no lugar */
    if (isOrbitalPhase(phase)) sound.playTravel();
    else this.travelTo("routes", flightSeconds);
    visit.begin();
  }

  /** Do datacenter, a viagem até o Contato segue pela fibra óptica, junto com os dados. */
  startContact(): void {
    const { phase } = this.deps.store.getState();
    const canLaunch =
      phase === "technologies" &&
      !this.surface.isLeaving &&
      this.deps.datacenter.isArrivalReady &&
      !this.deps.prefersReducedMotion;
    if (canLaunch) this.travelThroughFiber();
    else this.startOrbitalSection("contact");
  }

  /** Do espaço até o datacenter: São Paulo vista do alto, a cidade, o prédio e a recepção. */
  startTechnologies(): void {
    const { store, timeline, narrator, prefersReducedMotion } = this.deps;
    const { phase, isNimbaEnabled } = store.getState();
    if (phase === "sao-paulo" && !this.surface.isLeaving) return;
    if (phase === "technologies" && !this.surface.isLeaving) {
      this.technologiesVisit.goTo(0);
      return;
    }
    if (this.leaveSurfaceBefore(() => this.startTechnologies())) return;

    this.beginScene();
    store.setState({ phase: "sao-paulo" });
    this.isNimbaPresent = isNimbaEnabled;
    if (prefersReducedMotion) {
      this.skipToCorridor(0.9);
      return;
    }
    this.travelTo("sao-paulo", 6.4);
    timeline.after(1.2, () => {
      store.setState({ canSkipArrival: true });
      if (store.getState().isNimbaEnabled) narrator.speak("sao-paulo-region");
    });
    timeline.after(7, () => this.travelTo("sao-paulo-descent", 6.4));
    timeline.after(10.6, () => this.coverWithClouds());
    timeline.after(11.8, () => this.flyOverSaoPaulo());
  }

  /** Vai direto para o corredor de servidores. */
  skipArrival(): void {
    const { store, timeline, narrator, sound } = this.deps;
    if (!store.getState().canSkipArrival) return;
    sound.playTap();
    timeline.clear();
    narrator.forgetContinuation();
    narrator.hush();
    this.skipToCorridor(1.1);
  }

  /** Vai direto do datacenter para o espaço. */
  skipLaunch(): void {
    if (!this.deps.store.getState().canSkipLaunch) return;
    this.deps.sound.playTap();
    this.endLaunch();
  }

  exploreFreely(): void {
    if (this.leaveSurfaceBefore(() => this.exploreFreely())) return;
    const { store, narrator } = this.deps;
    this.beginScene();
    store.setState({ phase: "exploring", panel: "exploring" });
    this.travelTo("exploring", this.returnSeconds);
    if (!store.getState().isNimbaEnabled) return;
    this.isNimbaPresent = true;
    narrator.speak("free-exploration", () => this.presentSky());
  }

  restart(): void {
    if (this.leaveSurfaceBefore(() => this.restart())) return;
    const { store, timeline } = this.deps;
    this.beginScene();
    store.setState({ phase: "welcome" });
    this.isNimbaPresent = false;
    this.travelTo("welcome", this.returnSeconds);
    timeline.after(4.5, () => store.setState({ panel: "welcome" }));
    timeline.after(11, () => this.meetNimba());
  }

  repeatNarration(): void {
    if (["welcome", "exploring"].includes(this.deps.store.getState().phase)) {
      this.isNimbaPresent = true;
    }
    this.currentVisit?.holdAdvance();
    this.deps.narrator.repeatLast();
  }

  toggleNimba(): void {
    const { store, narrator } = this.deps;
    const { isNimbaEnabled, phase, hasDeparted } = store.getState();
    const isEnabled = !isNimbaEnabled;
    const isVisiting = hasNimbaInCorner(phase);

    store.setState({ isNimbaEnabled: isEnabled });
    narrator.isMuted = !isEnabled;
    if (!isEnabled) {
      narrator.hush();
      this.currentVisit?.continueWithoutGuide();
    }
    if (isVisiting) this.isNimbaPresent = isEnabled;
    if (isEnabled && hasDeparted && phase !== "introduction" && phase !== "forming") {
      narrator.speak("acknowledgement");
    }
  }

  /** Abre um projeto ou documento por cima da cena. A visita espera ele ser fechado. */
  openDetail(detail: OpenDetail): void {
    const { store, sound } = this.deps;
    sound.playTap();
    store.setState({ openDetail: detail, panel: "section-stop" });
  }

  closeDetail(): void {
    const { store, sound } = this.deps;
    if (store.getState().openDetail === null) return;
    sound.playTap();
    store.setState({ openDetail: null });
    this.currentVisit?.lockSteps(DETAIL_CLOSING_SECONDS);
  }

  toggleSound(): void {
    const { store, sound } = this.deps;
    const isSoundEnabled = !store.getState().isSoundEnabled;
    store.setState({ isSoundEnabled });
    sound.setEnabled(isSoundEnabled);
  }

  /** Mexer no volume com o som desligado mostra que a pessoa quer ouvir de novo. */
  setSoundLevel(channel: SoundChannel, level: number): void {
    const { store, sound } = this.deps;
    const { soundLevels, isSoundEnabled } = store.getState();
    const levels = { ...soundLevels, [channel]: level };
    store.setState({ soundLevels: levels, isSoundEnabled: true });
    sound.setLevels(levels);
    if (!isSoundEnabled) sound.setEnabled(true);
  }

  resetSoundLevels(): void {
    const { store, sound } = this.deps;
    store.setState({ soundLevels: DEFAULT_SOUND_LEVELS, isSoundEnabled: true });
    sound.setLevels(DEFAULT_SOUND_LEVELS);
    sound.setEnabled(true);
    sound.playTap();
  }

  triggerSolarEruption(): void {
    this.deps.sound.playTap();
    this.deps.sky.triggerSolarEruption();
  }

  chooseMoonPhase(index: number): void {
    this.deps.sound.playTap();
    this.deps.sky.chooseMoonPhase(index);
  }

  /** Traz um planeta para perto, no lugar da Lua. Sem planeta, a Lua volta. */
  choosePlanet(chosenPlanet: PlanetId | null): void {
    this.deps.sound.playTap();
    this.deps.store.setState({ chosenPlanet });
  }

  /** A câmera voa ao lado da Estação Espacial Internacional, ou volta ao planeta inteiro. */
  toggleStationFlight(): void {
    const { store, sound, narrator } = this.deps;
    const isFollowingStation = !store.getState().isFollowingStation;
    narrator.forgetContinuation();
    narrator.hush();
    this.isNimbaPresent = false;
    store.setState({ isFollowingStation, chosenPlanet: null });
    sound.playTravel();
  }

  /** Leva a viagem até o buraco negro, ou de volta à Terra. */
  toggleBlackHoleVisit(): void {
    const { store, sound, narrator, timeline } = this.deps;
    const isAtBlackHole = !store.getState().isAtBlackHole;
    narrator.forgetContinuation();
    narrator.hush();
    this.isNimbaPresent = false;
    store.setState({ isAtBlackHole, isFollowingStation: false, chosenPlanet: null });
    sound.playTravel();
    if (this.blackHolePresentation) timeline.cancel(this.blackHolePresentation);
    if (isAtBlackHole && store.getState().isNimbaEnabled) {
      this.blackHolePresentation = timeline.after(BLACK_HOLE_APPROACH_SECONDS, () =>
        this.presentBlackHole(),
      );
    }
  }

  /** Mais uma estrela para o buraco negro engolir. */
  launchStar(): void {
    this.deps.sound.playTravel();
    this.deps.sky.launchStar();
  }

  private arriveInSalvador(): void {
    this.surface.arriveAt("salvador");
    this.deps.store.setState({ phase: "about" });
    this.aboutVisit.begin();
  }

  /** A câmera desce sobre a cidade, para diante do prédio e entra pela recepção. */
  private flyOverSaoPaulo(): void {
    const { store, timeline, narrator, sound, datacenter } = this.deps;
    if (!datacenter.isArrivalReady) {
      this.enterCorridor();
      return;
    }
    this.surface.arriveAt("datacenter");
    datacenter.arrive(CITY_FLIGHT_SECONDS);
    sound.playTravel();
    timeline.after(2.4, () => {
      if (store.getState().isNimbaEnabled) narrator.speak("datacenter-arrival");
    });
    timeline.after(CITY_FLIGHT_SECONDS * 0.8, () => sound.playTap());
    timeline.after(CITY_FLIGHT_SECONDS - 1.2, () => this.beginTechnologiesVisit());
  }

  private travelThroughFiber(): void {
    const { store, timeline, narrator, sound, datacenter, contact } = this.deps;
    this.beginScene();
    store.setState({ phase: "fiber-flight" });
    datacenter.launch(FIBER_FLIGHT_SECONDS);
    sound.playFiberFlight();
    this.surface.leaveByLaunch(FIBER_FLIGHT_SECONDS, () => {
      contact.lightLaunchTrail();
      this.startOrbitalSection("contact");
    });
    timeline.after(0.8, () => store.setState({ canSkipLaunch: true }));
    timeline.after(3.7, () => {
      if (store.getState().isNimbaEnabled) narrator.speak("light-through-fiber");
    });
    timeline.after(5.5, () => sound.setAmbience("space"));
    timeline.after(7, () => sound.playTravel());
  }

  /** Interrompe a viagem pela fibra. O destino combinado continua valendo. */
  private endLaunch(): void {
    this.beginScene();
    this.surface.skipLaunch();
  }

  private skipToCorridor(seconds: number): void {
    this.deps.store.setState({ canSkipArrival: false });
    this.coverWithClouds();
    this.deps.timeline.after(seconds, () => this.enterCorridor());
  }

  private enterCorridor(): void {
    this.deps.datacenter.skipArrival();
    this.surface.arriveAt("datacenter");
    this.beginTechnologiesVisit();
  }

  private beginTechnologiesVisit(): void {
    this.deps.store.setState({ phase: "technologies", canSkipArrival: false });
    this.technologiesVisit.begin();
  }

  private coverWithClouds(): void {
    this.surface.isVeiled = true;
  }

  /** Na superfície, a câmera sobe antes de seguir. Devolve se a viagem vai esperar por isso. */
  private leaveSurfaceBefore(continueJourney: () => void): boolean {
    const { surface } = this;
    if (!surface.isOnSurface) return false;
    if (surface.isLeaving) {
      surface.redirect(continueJourney);
      if (surface.isLaunching) this.endLaunch();
      return true;
    }
    this.beginScene();
    surface.leave(continueJourney);
    return true;
  }

  private get returnSeconds(): number {
    return this.deps.camera.isNearSurface ? 8.5 : 6;
  }

  /** Nome, nuvem e halo: cada fala muda a forma da Nimba. */
  private introduceNimba(): void {
    const { store, timeline, narrator, sound } = this.deps;

    const explainPurpose = () => {
      this.nimbaShape = "spiral";
      store.setState({ nameOriginStep: null });
      narrator.speak("purpose", () => this.askHowToVisit());
    };
    const explainHalo = () => {
      this.nimbaShape = "halo";
      narrator.speak("halo-meaning", explainPurpose);
    };
    const explainName = () => {
      this.nimbaShape = "cloud";
      store.setState({ nameOriginStep: 1 });
      timeline.after(3.9, () => store.setState({ nameOriginStep: 2 }));
      timeline.after(4.7, () => {
        store.setState({ nameOriginStep: 3 });
        sound.playGuideArrival();
      });
      narrator.speak("name-meaning", explainHalo);
    };
    narrator.speak("greeting", explainName);
  }

  private askHowToVisit(): void {
    this.beginScene();
    this.deps.store.setState({ panel: "tour-choice" });
    this.deps.narrator.speak("tour-choice");
  }

  /** Campo magnético e fases da Lua, só na primeira vez. */
  private presentSky(): void {
    const { timeline, narrator, sky } = this.deps;
    const leave = () => {
      this.isNimbaPresent = false;
    };
    if (this.hasPresentedSky) {
      leave();
      return;
    }
    this.hasPresentedSky = true;
    timeline.after(1.2, () => sky.triggerSolarEruption());
    narrator.speak("magnetic-field", () => narrator.speak("moon-phases", leave));
  }

  private presentBlackHole(): void {
    const { narrator } = this.deps;
    this.isNimbaPresent = true;
    narrator.speak("black-hole", () =>
      narrator.speak("falling-star", () => {
        this.isNimbaPresent = false;
      }),
    );
  }

  /** Limpa o que restou da cena anterior antes de começar outra. */
  private beginScene(destination?: OrbitalPhase): void {
    const { store, timeline, narrator } = this.deps;
    this.leaveOrbitalSections(destination);
    timeline.clear();
    narrator.forgetContinuation();
    narrator.hush();
    this.nimbaShape = "spiral";
    store.setState({
      panel: null,
      canSkipIntroduction: false,
      canSkipArrival: false,
      canSkipLaunch: false,
      nameOriginStep: null,
      stopIndex: null,
      openDetail: null,
      chosenPlanet: null,
      isFollowingStation: false,
      isAtBlackHole: false,
    });
    this.surface.isVeiled = false;
  }

  /** Seções anteriores ao destino esperam a câmera dele chegar. As outras voltam ao planeta. */
  private leaveOrbitalSections(destination?: OrbitalPhase): void {
    const destinationIndex = destination ? orbitalPhases.indexOf(destination) : -1;
    orbitalPhases.forEach((phase, index) => {
      if (phase === destination) return;
      if (index < destinationIndex) this.deps[phase].handOver();
      else this.deps[phase].depart(this.pace(SECTION_DEPARTURE_SECONDS, 0.4));
    });
  }

  private travelTo(pose: CameraPoseId, seconds: number): void {
    this.flyTo(pose, seconds);
    this.deps.sound.playTravel();
  }

  private flyTo(pose: CameraPoseId, seconds: number): void {
    this.deps.camera.flyTo(pose, this.pace(seconds, 0.6));
  }

  private pace(seconds: number, reducedMotionSeconds: number): number {
    return this.deps.prefersReducedMotion ? reducedMotionSeconds : seconds;
  }
}
