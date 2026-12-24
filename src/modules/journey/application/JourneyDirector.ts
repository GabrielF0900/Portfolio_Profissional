import { narrations, type Narrator, type NimbaShape } from "@/modules/guide";
import type { Store } from "@/shared/state/create-store";
import type { Timeline } from "@/shared/time/Timeline";
import type { CameraPoseId } from "../domain/camera-pose";
import type { JourneyState } from "./journey-state";
import type { JourneyCamera, JourneySky, JourneySound } from "./ports";

export interface JourneyDirectorDependencies {
  store: Store<JourneyState>;
  timeline: Timeline;
  narrator: Narrator;
  camera: JourneyCamera;
  sound: JourneySound;
  sky: JourneySky;
  prefersReducedMotion: boolean;
}

const narrationUrls = Object.fromEntries(
  Object.entries(narrations).map(([id, { audioUrl }]) => [id, audioUrl]),
);

/** Conduz a viagem: decide o que acontece, em que ordem e quando. */
export class JourneyDirector {
  nimbaShape: NimbaShape = "spiral";
  isNimbaPresent = false;
  private departureTime: number | null = null;
  private hasPresentedSky = false;

  constructor(private readonly deps: JourneyDirectorDependencies) {}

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

  startGuidedTour(): void {
    const { store, timeline } = this.deps;
    if (store.getState().phase === "salvador") return;

    this.beginScene();
    store.setState({ phase: "salvador" });
    this.isNimbaPresent = store.getState().isNimbaEnabled;
    if (this.isNimbaPresent) this.deps.narrator.speak("tour-accepted");
    timeline.after(0.9, () => this.travelTo("salvador", 5.6));
    timeline.after(this.pace(6.5, 1.5), () => store.setState({ panel: "salvador" }));
  }

  exploreFreely(): void {
    const { store, narrator } = this.deps;
    this.beginScene();
    store.setState({ phase: "exploring", panel: "exploring" });
    this.travelTo("exploring", 6);
    if (!store.getState().isNimbaEnabled) return;
    this.isNimbaPresent = true;
    narrator.speak("free-exploration", () => this.presentSky());
  }

  restart(): void {
    const { store, timeline } = this.deps;
    this.beginScene();
    store.setState({ phase: "welcome" });
    this.isNimbaPresent = false;
    this.travelTo("welcome", 6);
    timeline.after(4.5, () => store.setState({ panel: "welcome" }));
    timeline.after(11, () => this.meetNimba());
  }

  repeatNarration(): void {
    if (["welcome", "exploring"].includes(this.deps.store.getState().phase)) {
      this.isNimbaPresent = true;
    }
    this.deps.narrator.repeatLast();
  }

  toggleNimba(): void {
    const { store, narrator } = this.deps;
    const { isNimbaEnabled, phase, hasDeparted } = store.getState();
    const isEnabled = !isNimbaEnabled;
    const isVisiting = phase === "exploring" || phase === "salvador";

    store.setState({ isNimbaEnabled: isEnabled });
    narrator.isMuted = !isEnabled;
    if (!isEnabled) narrator.hush();
    if (isVisiting) this.isNimbaPresent = isEnabled;
    if (isEnabled && hasDeparted && phase !== "introduction" && phase !== "forming") {
      narrator.speak("acknowledgement");
    }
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
  private beginScene(): void {
    const { store, timeline, narrator } = this.deps;
    timeline.clear();
    narrator.forgetContinuation();
    narrator.hush();
    this.nimbaShape = "spiral";
    store.setState({ panel: null, canSkipIntroduction: false, nameOriginStep: null });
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
