import {
  Color,
  Group,
  LinearSRGBColorSpace,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  Vector2,
  Vector3,
  type Texture,
} from "three";
import { smoothStep } from "@/shared/math/interpolation";
import { disableFrustumCulling } from "@/shared/three/disable-frustum-culling";
import { kanbanBoardData } from "../../../../infrastructure/kanban-board-data";
import type { Rgb } from "@/shared/three/merge-colored-geometries";
import type { StrengthSymbol, SymbolFrame, SymbolOptions } from "../StrengthSymbol";
import { symbolPanelOptions } from "../symbol-material-options";
import { CARD_SIZE, KanbanCard } from "./KanbanCard";
import { KanbanFlow } from "./KanbanFlow";
import { KanbanSparks } from "./KanbanSparks";
import { paintKanbanCard, paintKanbanColumn } from "./paint-kanban-textures";
import boardPanelFragment from "./shaders/board-panel.frag.glsl";
import boardPanelVertex from "./shaders/board-panel.vert.glsl";

const COLUMN_POSITIONS = [-0.98, 0, 0.98] as const;
const ROW_POSITIONS = [0.4, -0.1, -0.6] as const;
const COLUMN_SIZE = [0.88, 1.89] as const;
const BOARD_HEIGHT = -0.05;
const DONE_COLUMN = 2;
const SECONDS_BETWEEN_MOVES = 2.6;
const TRAIL_COLOR: Rgb = [0.45, 0.75, 1];
const DONE_COLOR: Rgb = [0.42, 1, 0.72];

function getSlot(column: number, row: number): Vector3 {
  return new Vector3(COLUMN_POSITIONS[column], ROW_POSITIONS[row], 0.1);
}

/** Cultura ágil: quadro Kanban com cartões que andam sozinhos. */
export class KanbanSymbol implements StrengthSymbol {
  readonly object = new Group();
  readonly scale = 12;
  private readonly uniforms;
  private readonly flow = new KanbanFlow();
  private readonly columns: Mesh<PlaneGeometry, ShaderMaterial>[];
  private readonly cards: KanbanCard[];
  private readonly sparks: KanbanSparks;
  private readonly celebrationSparks: number;
  private secondsUntilMove = 1.4;

  constructor({ time, pixelScale, isCompact, fontFamily }: SymbolOptions) {
    this.uniforms = { uTime: time, uPixelScale: pixelScale, uFormation: { value: 0 } };
    this.columns = kanbanBoardData.columns.map((data, i) => {
      const panel = this.createPanelMaterial(paintKanbanColumn(data, fontFamily), {
        color: data.color,
        size: COLUMN_SIZE,
        isCard: false,
      });
      const column = new Mesh(new PlaneGeometry(...COLUMN_SIZE), panel);
      column.position.set(COLUMN_POSITIONS[i], BOARD_HEIGHT, 0);
      column.renderOrder = 3;
      return column;
    });
    this.cards = kanbanBoardData.cards.map(
      (data, i) =>
        new KanbanCard(
          this.createPanelMaterial(paintKanbanCard(data, fontFamily), {
            color: data.color,
            size: CARD_SIZE,
            isCard: true,
          }),
          i,
        ),
    );
    this.sparks = new KanbanSparks(this.uniforms, isCompact ? 110 : 260);
    this.celebrationSparks = isCompact ? 16 : 34;
    this.forEachSlot((card, column, slot) => card.place(column, slot));
    this.object.add(
      ...this.columns,
      ...this.cards.map((card) => card.object),
      this.sparks.object,
    );
    disableFrustumCulling(this.object);
  }

  update(frame: SymbolFrame): void {
    const { deltaSeconds, formation, prefersReducedMotion } = frame;
    this.uniforms.uFormation.value = formation;
    this.updateColumns(frame);
    if (formation >= 0.98 && !prefersReducedMotion) {
      this.secondsUntilMove -= deltaSeconds;
      if (this.secondsUntilMove < 0) this.moveNextCard();
    }
    this.cards.forEach((card, i) => this.updateCard(card, i, frame));
    this.sparks.update(deltaSeconds);
  }

  private updateColumns({ formation, deltaSeconds }: SymbolFrame): void {
    this.columns.forEach((column, i) => {
      const progress = smoothStep((formation - i * 0.12) / 0.4);
      const { uOpacity, uHighlight } = column.material.uniforms;
      uOpacity.value = progress;
      uHighlight.value *= Math.exp(-deltaSeconds * 1.6);
      column.position.z = (1 - progress) * -0.8;
      column.position.y = BOARD_HEIGHT - (1 - progress) * 0.25;
    });
  }

  private updateCard(card: KanbanCard, index: number, frame: SymbolFrame): void {
    const isOnBoard = this.flow.columns[card.column].includes(index);
    const leavesTrail = card.isChangingColumn && card.flightProgress < 0.92;
    if (leavesTrail && Math.random() < frame.deltaSeconds * 60) {
      this.sparks.emit(card.position, 1, 0, TRAIL_COLOR);
    }
    if (card.update(frame, isOnBoard) !== "changed-column") return;
    this.columns[card.column].material.uniforms.uHighlight.value = 1;
    if (card.column === DONE_COLUMN) {
      this.sparks.emit(card.position, this.celebrationSparks, 0.4, DONE_COLOR);
    }
  }

  private moveNextCard(): void {
    this.secondsUntilMove = SECONDS_BETWEEN_MOVES;
    const move = this.flow.moveNext((card) => !this.cards[card].isLeaving);
    if (move?.kind === "leave") this.cards[move.card].isLeaving = true;
    if (move?.kind === "enter") {
      this.cards[move.card].enter(getSlot(0, this.flow.columns[0].length - 1));
    }
    this.forEachSlot((card, column, slot) => {
      if (!card.isHeadedTo(slot)) card.flyTo(column, slot);
    });
  }

  private forEachSlot(visit: (card: KanbanCard, column: number, slot: Vector3) => void): void {
    this.flow.columns.forEach((cards, column) =>
      cards.forEach((card, row) => visit(this.cards[card], column, getSlot(column, row))),
    );
  }

  private createPanelMaterial(
    texture: Texture,
    { color, size, isCard }: { color: string; size: readonly [number, number]; isCard: boolean },
  ): ShaderMaterial {
    const { r, g, b } = new Color().setStyle(color, LinearSRGBColorSpace);
    return new ShaderMaterial({
      ...symbolPanelOptions,
      defines: isCard ? { IS_CARD: "" } : {},
      uniforms: {
        ...this.uniforms,
        uPanelMap: { value: texture },
        uOpacity: { value: 0 },
        uAccent: { value: new Vector3(r, g, b) },
        uSize: { value: new Vector2(...size) },
        uDone: { value: 0 },
        uProgress: { value: 0 },
        uHighlight: { value: 0 },
      },
      vertexShader: boardPanelVertex,
      fragmentShader: boardPanelFragment,
    });
  }
}
