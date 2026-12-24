import { Mesh, PlaneGeometry, Vector3, type ShaderMaterial } from "three";
import { clamp, smoothStep } from "@/shared/math/interpolation";
import type { SymbolFrame } from "../StrengthSymbol";

export const CARD_SIZE = [0.74, 0.434] as const;
const IN_PROGRESS_COLUMN = 1;
const DONE_COLUMN = 2;
/** Parte do trabalho que a barra mostra pronta em cada coluna. */
const WORK_BY_COLUMN = [0, 0.86, 1];
const COLUMN_CHANGE_SECONDS = 1.9;
const REORDER_SECONDS = 1.1;

export type CardLanding = "changed-column" | "reordered" | null;

/** Cartão que voa entre as colunas, ganha o sinal de feito e sai de cena. */
export class KanbanCard {
  readonly object: Mesh<PlaneGeometry, ShaderMaterial>;
  readonly position = new Vector3();
  isLeaving = false;
  private opacity = 0;
  private doneProgress = 0;
  private workProgress = 0;
  private flight = 1;
  private changesColumn = false;
  private readonly start = new Vector3();
  private readonly target = new Vector3();

  constructor(
    material: ShaderMaterial,
    private readonly index: number,
    public column = 0,
  ) {
    this.object = new Mesh(new PlaneGeometry(...CARD_SIZE), material);
    this.object.renderOrder = 5;
  }

  get isChangingColumn(): boolean {
    return this.changesColumn && this.flight < 1;
  }

  get flightProgress(): number {
    return this.flight;
  }

  /** Coloca o cartão no lugar, sem animação. */
  place(column: number, slot: Vector3): void {
    this.column = column;
    this.opacity = 1;
    this.doneProgress = Number(column === DONE_COLUMN);
    this.workProgress = WORK_BY_COLUMN[column];
    this.position.copy(slot);
    this.target.copy(slot);
  }

  /** Volta para o começo do quadro, surgindo de baixo. */
  enter(slot: Vector3): void {
    this.doneProgress = 0;
    this.workProgress = 0;
    this.column = 0;
    this.position.copy(slot);
    this.position.y -= 0.25;
    this.flyTo(0, slot);
  }

  flyTo(column: number, slot: Vector3): void {
    this.start.copy(this.position);
    this.target.copy(slot);
    this.flight = 0;
    this.changesColumn = this.column !== column;
    this.column = column;
  }

  isHeadedTo(slot: Vector3): boolean {
    return this.target.distanceTo(slot) <= 0.01;
  }

  update(frame: SymbolFrame, isOnBoard: boolean): CardLanding {
    const { deltaSeconds } = frame;
    if (this.isLeaving) {
      this.opacity = Math.max(0, this.opacity - deltaSeconds * 1.1);
      this.position.y += deltaSeconds * 0.25;
      if (this.opacity === 0) this.isLeaving = false;
    } else if (isOnBoard) {
      this.opacity = Math.min(1, this.opacity + deltaSeconds * 1.4);
    }
    const landing = this.move(deltaSeconds);
    this.updateDoneMark(deltaSeconds);
    this.draw(frame);
    return landing;
  }

  private move(deltaSeconds: number): CardLanding {
    const { object, position } = this;
    if (this.flight >= 1) {
      if (!this.isLeaving) position.lerp(this.target, 1 - Math.exp(-deltaSeconds * 6));
      object.rotation.set(0, 0, 0);
      return null;
    }
    const seconds = this.changesColumn ? COLUMN_CHANGE_SECONDS : REORDER_SECONDS;
    this.flight = Math.min(1, this.flight + deltaSeconds / seconds);
    const progress = smoothStep(this.flight);
    const arc = Math.sin(Math.PI * progress) * (this.changesColumn ? 1 : 0.15);
    position.lerpVectors(this.start, this.target, progress);
    position.z += arc * 0.62;
    position.y += arc * 0.1;
    object.rotation.set(-arc * 0.16, arc * 0.34, -arc * 0.1);
    if (this.flight < 1) return null;
    return this.changesColumn ? "changed-column" : "reordered";
  }

  private updateDoneMark(deltaSeconds: number): void {
    const isGone = this.isLeaving || this.opacity === 0;
    if (isGone) return;
    const isDone = this.column === DONE_COLUMN && this.flight >= 1;
    this.doneProgress += (Number(isDone) - this.doneProgress) * (1 - Math.exp(-deltaSeconds * 5));
    const speed = this.column === IN_PROGRESS_COLUMN ? 0.35 : 2.4;
    this.workProgress +=
      (WORK_BY_COLUMN[this.column] - this.workProgress) * (1 - Math.exp(-deltaSeconds * speed));
  }

  private draw({ time, formation, prefersReducedMotion }: SymbolFrame): void {
    const { object, index } = this;
    const { uDone, uProgress, uHighlight, uOpacity } = object.material.uniforms;
    object.position.copy(this.position);
    if (!prefersReducedMotion) object.position.y += Math.sin(time * 0.9 + index * 1.7) * 0.008;
    uDone.value = this.doneProgress;
    uProgress.value = this.workProgress;
    uHighlight.value = this.isChangingColumn ? Math.sin(Math.PI * this.flight) : 0;
    uOpacity.value = this.opacity * smoothStep(clamp((formation - 0.35 - index * 0.05) / 0.3));
    object.visible = uOpacity.value > 0.002;
    object.renderOrder = this.isChangingColumn ? 7 : 5;
  }
}
