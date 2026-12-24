const COLUMN_CAPACITY = 3;
const MINIMUM_TO_DO = 2;
const TO_DO = 0;
const IN_PROGRESS = 1;
const DONE = 2;

export type KanbanMove =
  | { kind: "enter"; card: number }
  | { kind: "advance"; card: number }
  | { kind: "leave"; card: number };

/** Regras do quadro: quais cartões estão em cada coluna e qual anda a seguir. */
export class KanbanFlow {
  readonly columns: number[][] = [[3, 4], [1, 2], [0]];
  private readonly waiting: number[] = [5, 6];
  private canFinishNext = false;

  /** `isReady` diz se o cartão que volta para a fila já saiu de cena. */
  moveNext(isReady: (card: number) => boolean): KanbanMove | null {
    const [toDo, inProgress, done] = this.columns;
    if (done.length >= COLUMN_CAPACITY) {
      const card = done.shift()!;
      this.waiting.push(card);
      return { kind: "leave", card };
    }
    if (toDo.length < MINIMUM_TO_DO && this.waiting.length > 0 && isReady(this.waiting[0])) {
      const card = this.waiting.shift()!;
      toDo.push(card);
      return { kind: "enter", card };
    }
    /* os cartões se alternam: um termina, outro começa */
    this.canFinishNext = !this.canFinishNext;
    if (this.canFinishNext && inProgress.length > 0) return this.advance(IN_PROGRESS, DONE);
    if (toDo.length > 0 && inProgress.length < COLUMN_CAPACITY) {
      return this.advance(TO_DO, IN_PROGRESS);
    }
    return null;
  }

  private advance(from: number, to: number): KanbanMove {
    const card = this.columns[from].shift()!;
    this.columns[to].push(card);
    return { kind: "advance", card };
  }
}
