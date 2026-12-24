export interface ScheduledAction {
  dueTime: number;
  run: () => void;
}

/** Relógio da cena. Avança com os quadros, então para junto quando a página é pausada. */
export class Timeline {
  private readonly actions = new Set<ScheduledAction>();
  private currentTime = 0;

  get time(): number {
    return this.currentTime;
  }

  after(seconds: number, run: () => void): ScheduledAction {
    const action = { dueTime: this.currentTime + seconds, run };
    this.actions.add(action);
    return action;
  }

  cancel(action: ScheduledAction): void {
    this.actions.delete(action);
  }

  clear(): void {
    this.actions.clear();
  }

  advance(deltaSeconds: number): void {
    this.currentTime += deltaSeconds;
    for (const action of Array.from(this.actions)) {
      /* uma ação anterior deste mesmo quadro pode ter limpado a fila */
      if (action.dueTime > this.currentTime || !this.actions.delete(action)) continue;
      action.run();
    }
  }
}
