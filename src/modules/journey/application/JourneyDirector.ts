import type { AboutStop } from "@/modules/about";
import type { CertificationStop } from "@/modules/certifications";
import type { ExperienceStop } from "@/modules/experience";
import { narrations, type NarrationId, type Narrator, type NimbaShape } from "@/modules/guide";
import type { ProjectStop } from "@/modules/projects";
import type { Store } from "@/shared/state/create-store";
import type { Timeline } from "@/shared/time/Timeline";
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
  JourneyCamera,
  JourneySky,
  JourneySound,
  OrbitalStage,
  SectionStage,
} from "./ports";
import { SectionVisit, type SectionVisitControls } from "./SectionVisit";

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

/** Onde a câmera está: no espaço, em volta do planeta, ou no mar de Salvador. */
export type JourneyPlace = "space" | "salvador";

/** Conduz a viagem: decide o que acontece, em que ordem e quando. */
export class JourneyDirector {
  nimbaShape: NimbaShape = "spiral";
  isNimbaPresent = false;
  place: JourneyPlace = "space";
  /** Nuvens cobrem a tela enquanto a cena muda. */
  isVeiled = false;
  private readonly aboutVisit: SectionVisit<AboutStop>;
  private readonly orbitalVisits: Readonly<Record<OrbitalPhase, SectionVisitControls>>;
  private departureTime: number | null = null;
  private hasPresentedSky = false;
  /** O que fazer depois de subir de Salvador. Existe só durante a subida. */
  private afterSalvador: (() => void) | null = null;

  constructor(private readonly deps: JourneyDirectorDependencies) {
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
      projects: new SectionVisit({ tour: deps.projectsTour, stage: deps.projects }, deps),
    };
  }

  /** Visita da seção em cena, ou null fora das seções. */
  get currentVisit(): SectionVisitControls | null {
    const visits: Partial<Record<JourneyPhase, SectionVisitControls>> = {
      about: this.aboutVisit,
      ...this.orbitalVisits,
    };
    return visits[this.deps.store.getState().phase] ?? null;
  }

  get secondsSinceDeparture(): number | null {
    return this.departureTime === null ? null : this.deps.timeline.time - this.departureTime;
  }

  depart(): void {
    const { store, timeline, sound } = this.deps;
    const { isReady, hasDeparted, isSoundEnabled } = store.getState();
    if (!isReady || hasDeparted) return;

    this.departureTime = timeline.time;
    sound.start();
    sound.setEnabled(isSoundEnabled);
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
    if (this.place === "salvador") {
      if (this.afterSalvador) this.afterSalvador = () => this.startGuidedTour();
      else this.aboutVisit.goTo(0);
      return;
    }

    this.beginScene();
    store.setState({ phase: "salvador" });
    this.isNimbaPresent = store.getState().isNimbaEnabled;
    if (this.isNimbaPresent) narrator.speak("tour-accepted");
    const descentStart = this.isNimbaPresent ? 7 : 5.4;
    timeline.after(0.9, () => this.travelTo("salvador", 5.6));
    timeline.after(descentStart, () => this.travelTo("descent", 6.6));
    timeline.after(descentStart + this.pace(3.7, 0.1), () => {
      this.isVeiled = true;
    });
    timeline.after(descentStart + this.pace(4.8, 0.9), () => this.arriveInSalvador());
  }

  /** Sai de onde estiver e segue até uma das seções em volta do planeta. */
  startOrbitalSection(section: OrbitalPhase): void {
    if (this.place === "salvador") {
      this.leaveSalvador(() => this.startOrbitalSection(section));
      return;
    }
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

  exploreFreely(): void {
    if (this.place === "salvador") {
      this.leaveSalvador(() => this.exploreFreely());
      return;
    }
    const { store, narrator } = this.deps;
    this.beginScene();
    store.setState({ phase: "exploring", panel: "exploring" });
    this.travelTo("exploring", this.returnSeconds);
    if (!store.getState().isNimbaEnabled) return;
    this.isNimbaPresent = true;
    narrator.speak("free-exploration", () => this.presentSky());
  }

  restart(): void {
    if (this.place === "salvador") {
      this.leaveSalvador(() => this.restart());
      return;
    }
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

  triggerSolarEruption(): void {
    this.deps.sound.playTap();
    this.deps.sky.triggerSolarEruption();
  }

  chooseMoonPhase(index: number): void {
    this.deps.sound.playTap();
    this.deps.sky.chooseMoonPhase(index);
  }

  private arriveInSalvador(): void {
    this.place = "salvador";
    this.isVeiled = false;
    this.deps.sound.setAtSea(true);
    this.deps.store.setState({ phase: "about" });
    this.aboutVisit.begin();
  }

  /** Sobe pelas nuvens e só então segue para o próximo destino. */
  private leaveSalvador(continueJourney: () => void): void {
    const isAlreadyLeaving = this.afterSalvador !== null;
    /* se a pessoa mudar de ideia durante a subida, vale o último pedido */
    this.afterSalvador = continueJourney;
    if (isAlreadyLeaving) return;
    const { timeline, camera, sound, salvador, prefersReducedMotion } = this.deps;
    this.beginScene();
    sound.playTravel();
    if (!prefersReducedMotion) salvador.depart(6.4);
    timeline.after(this.pace(2.5, 0.05), () => {
      this.isVeiled = true;
    });
    timeline.after(this.pace(4.1, 0.9), () => {
      const continueToDestination = this.afterSalvador;
      this.afterSalvador = null;
      this.isVeiled = false;
      this.place = "space";
      sound.setAtSea(false);
      camera.jumpTo("ascent");
      continueToDestination?.();
    });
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
      nameOriginStep: null,
      stopIndex: null,
      openDetail: null,
    });
    this.isVeiled = false;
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
