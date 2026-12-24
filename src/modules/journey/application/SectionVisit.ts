import type { NarrationId, Narrator } from "@/modules/guide";
import type { Store } from "@/shared/state/create-store";
import type { ScheduledAction, Timeline } from "@/shared/time/Timeline";
import type { SectionTour, StopPacing } from "../domain/section-tour";
import type { JourneyState } from "./journey-state";
import type { JourneySound, SectionStage } from "./ports";

export interface SectionVisitDependencies {
  store: Store<JourneyState>;
  timeline: Timeline;
  narrator: Narrator;
  sound: JourneySound;
  prefersReducedMotion: boolean;
}

export interface SectionVisitPlan<StopId extends string> {
  tour: SectionTour<StopId, NarrationId>;
  stage: SectionStage<StopId>;
  /** Segue para a próxima seção depois da última parada. */
  onComplete?: () => void;
}

/** Comandos que valem para a visita de qualquer seção. */
export interface SectionVisitControls {
  readonly canStep: boolean;
  /** Entra na seção pela primeira parada. */
  begin: () => void;
  goTo: (index: number) => void;
  step: (direction: 1 | -1) => void;
  continueWithoutGuide: () => void;
  holdAdvance: () => void;
  lockSteps: (seconds: number) => void;
}

const REDUCED_MOTION_PACING: StopPacing = { flight: 0.5, panel: 0.2, narration: 0.4 };
/** Tempo mínimo entre dois comandos, para um gesto não pular paradas. */
const STEP_INTERVAL = 1.5;
const RETRY_SECONDS = 0.4;

/** Conduz as paradas de uma seção: voo, texto, fala e avanço automático. */
export class SectionVisit<StopId extends string> implements SectionVisitControls {
  private lockedUntil = 0;
  private pendingAdvance: ScheduledAction | null = null;

  constructor(
    private readonly plan: SectionVisitPlan<StopId>,
    private readonly deps: SectionVisitDependencies,
  ) {}

  get canStep(): boolean {
    const { store, timeline } = this.deps;
    const { stopIndex, openDetail } = store.getState();
    return stopIndex !== null && openDetail === null && timeline.time > this.lockedUntil;
  }

  begin(): void {
    const { stage, tour } = this.plan;
    const pacing = this.getPacing(tour.pacing.arrival);
    stage.enter(tour.stops[0].id, pacing.flight);
    this.presentStop(0, pacing);
  }

  goTo(index: number): void {
    const { stage, tour } = this.plan;
    if (!tour.stops[index]) return;
    const { timeline, narrator, sound } = this.deps;
    const pacing = this.getPacing(tour.stops[index].pacing ?? tour.pacing.betweenStops);
    timeline.clear();
    narrator.forgetContinuation();
    narrator.hush();
    stage.showStop(tour.stops[index].id, pacing.flight);
    sound.playTravel();
    this.presentStop(index, pacing);
  }

  step(direction: 1 | -1): void {
    const { stopIndex } = this.deps.store.getState();
    if (stopIndex === null || !this.canStep) return;
    if (direction === 1) this.advanceFrom(stopIndex);
    else this.goTo(stopIndex - 1);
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

  lockSteps(seconds: number): void {
    this.lockedUntil = Math.max(this.lockedUntil, this.deps.timeline.time + seconds);
  }

  private get lastIndex(): number {
    return this.plan.tour.stops.length - 1;
  }

  private getPacing(regularPacing: StopPacing): StopPacing {
    return this.deps.prefersReducedMotion ? REDUCED_MOTION_PACING : regularPacing;
  }

  private advanceFrom(index: number): void {
    if (index < this.lastIndex) this.goTo(index + 1);
    else this.plan.onComplete?.();
  }

  private presentStop(index: number, pacing: StopPacing): void {
    const { store, timeline, narrator, prefersReducedMotion } = this.deps;
    const { narration, pauseAfterNarration } = this.plan.tour.stops[index];
    this.pendingAdvance = null;
    this.lockedUntil = timeline.time + (prefersReducedMotion ? 0.3 : STEP_INTERVAL);
    store.setState({ stopIndex: index, panel: null });
    timeline.after(pacing.panel, () => store.setState({ panel: "section-stop" }));
    if (!store.getState().isNimbaEnabled) return;

    const continueTour = () => {
      this.pendingAdvance = this.whenFree(pauseAfterNarration, () => this.advanceFrom(index));
    };
    const isEndOfTour = index === this.lastIndex && !this.plan.onComplete;
    this.whenFree(pacing.narration, () =>
      narrator.speak(narration, isEndOfTour ? undefined : continueTour),
    );
  }

  /** Espera se houver um menu ou um detalhe aberto, ou uma fala sendo repetida. */
  private whenFree(seconds: number, run: () => void): ScheduledAction {
    const { store, timeline, narrator } = this.deps;
    return timeline.after(seconds, () => {
      const { isMenuOpen, openDetail } = store.getState();
      if (!isMenuOpen && openDetail === null && !narrator.isRepeating) run();
      else this.pendingAdvance = this.whenFree(RETRY_SECONDS, run);
    });
  }
}
