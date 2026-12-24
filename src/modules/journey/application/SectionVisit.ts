import type { NarrationId, Narrator } from "@/modules/guide";
import type { Store } from "@/shared/state/create-store";
import type { ScheduledAction, Timeline } from "@/shared/time/Timeline";
import type { SectionTour } from "../domain/section-tour";
import type { JourneyState } from "./journey-state";
import type { JourneySound, SectionStage } from "./ports";

export interface SectionVisitDependencies {
  store: Store<JourneyState>;
  timeline: Timeline;
  narrator: Narrator;
  sound: JourneySound;
  prefersReducedMotion: boolean;
}

/** Segundos até o texto e a fala aparecerem. A chegada à seção é mais longa. */
const ARRIVAL_DELAYS = { panel: 6.4, narration: 5 };
const STOP_DELAYS = { panel: 2.7, narration: 2.6 };
const REDUCED_MOTION_DELAYS = { panel: 0.2, narration: 0.4 };
const FLIGHT_SECONDS = 5.4;
const PAUSE_AFTER_NARRATION = 1.8;
/** Tempo mínimo entre dois comandos, para um gesto não pular paradas. */
const STEP_INTERVAL = 1.5;
const RETRY_SECONDS = 0.4;

/** Conduz as paradas de uma seção: voo, texto, fala e avanço automático. */
export class SectionVisit<StopId extends string> {
  private lockedUntil = 0;
  private pendingAdvance: ScheduledAction | null = null;

  constructor(
    private readonly tour: SectionTour<StopId, NarrationId>,
    private readonly stage: SectionStage<StopId>,
    private readonly deps: SectionVisitDependencies,
  ) {}

  get canStep(): boolean {
    const { store, timeline } = this.deps;
    return store.getState().stopIndex !== null && timeline.time > this.lockedUntil;
  }

  begin(): void {
    this.stage.enter(this.tour.stops[0].id, this.deps.prefersReducedMotion ? 0.5 : 8.5);
    this.presentStop(0, ARRIVAL_DELAYS);
  }

  goTo(index: number): void {
    if (!this.tour.stops[index]) return;
    const { timeline, narrator, sound, prefersReducedMotion } = this.deps;
    timeline.clear();
    narrator.forgetContinuation();
    narrator.hush();
    this.stage.showStop(
      this.tour.stops[index].id,
      prefersReducedMotion ? 0.5 : FLIGHT_SECONDS,
    );
    sound.playTravel();
    this.presentStop(index, STOP_DELAYS);
  }

  step(direction: 1 | -1): void {
    const { stopIndex } = this.deps.store.getState();
    if (stopIndex !== null && this.canStep) this.goTo(stopIndex + direction);
  }

  /** Sem a Nimba, o texto aparece logo e a pessoa avança no próprio ritmo. */
  continueWithoutGuide(): void {
    const { store, timeline } = this.deps;
    if (store.getState().stopIndex === null) return;
    timeline.clear();
    store.setState({ panel: "section-stop" });
  }

  /** A fala vai ser repetida: a próxima parada espera ela terminar de novo. */
  holdAdvance(): void {
    if (this.pendingAdvance) this.deps.timeline.cancel(this.pendingAdvance);
    this.pendingAdvance = null;
  }

  private presentStop(index: number, regularDelays: typeof STOP_DELAYS): void {
    const { store, timeline, narrator, prefersReducedMotion } = this.deps;
    const delays = prefersReducedMotion ? REDUCED_MOTION_DELAYS : regularDelays;
    this.pendingAdvance = null;
    this.lockedUntil = timeline.time + (prefersReducedMotion ? 0.3 : STEP_INTERVAL);
    store.setState({ stopIndex: index, panel: null });
    timeline.after(delays.panel, () => store.setState({ panel: "section-stop" }));
    if (!store.getState().isNimbaEnabled) return;

    const isLastStop = index === this.tour.stops.length - 1;
    const advance = isLastStop
      ? undefined
      : () => {
          this.pendingAdvance = this.whenFree(PAUSE_AFTER_NARRATION, () => this.goTo(index + 1));
        };
    this.whenFree(delays.narration, () =>
      narrator.speak(this.tour.stops[index].narration, advance),
    );
  }

  /** Espera se houver um menu aberto ou uma fala sendo repetida. */
  private whenFree(seconds: number, run: () => void): ScheduledAction {
    const { store, timeline, narrator } = this.deps;
    return timeline.after(seconds, () => {
      if (!store.getState().isMenuOpen && !narrator.isRepeating) run();
      else this.pendingAdvance = this.whenFree(RETRY_SECONDS, run);
    });
  }
}
