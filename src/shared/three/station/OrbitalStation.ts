import { Group, Matrix4 } from "three";
import { clamp } from "@/shared/math/interpolation";
import type { FrameContext } from "../frame-context";
import type { StationContext } from "./station-context";
import { StationLabel, type StationLabelOptions } from "./StationLabel";

export interface StationFrame extends FrameContext {
  time: number;
  /** Identificador do detalhe apontado pela pessoa, se houver. */
  focusedDetail: string | null;
}

/** Objeto da estação que abre um detalhe quando clicado. */
export interface DetailTarget {
  id: string;
  object: Group["children"][number];
  halfWidth: number;
  halfHeight: number;
}

type PartialOpacity<Options extends { opacity: unknown }> = Omit<Options, "opacity"> &
  Partial<Pick<Options, "opacity">>;

/** Conjunto de peças montado em um lugar da órbita, que aparece quando a câmera chega. */
export abstract class OrbitalStation {
  readonly object = new Group();
  protected readonly opacity = { value: 0 };
  private readonly labels: StationLabel[] = [];

  constructor(
    protected readonly context: StationContext,
    placement: Matrix4,
  ) {
    this.object.matrixAutoUpdate = false;
    this.object.matrix.copy(placement);
  }

  protected abstract animate(frame: StationFrame): void;

  /** Lista vazia enquanto a estação não terminou de aparecer. */
  get detailTargets(): readonly DetailTarget[] {
    return [];
  }

  reset(): void {
    this.opacity.value = 0;
  }

  update(frame: StationFrame, isActive: boolean): void {
    const growthSpeed = frame.prefersReducedMotion ? 4 : 0.62;
    this.opacity.value = clamp(
      this.opacity.value + frame.deltaSeconds * (isActive ? growthSpeed : -1.6),
    );
    this.object.visible = this.opacity.value > 0.004;
    if (!this.object.visible) return;
    this.labels.forEach((label) => label.setLayout(frame.viewport.isNarrow));
    this.animate(frame);
  }

  /** Sem opacidade própria, a placa aparece junto com a estação. */
  protected addLabel({
    opacity = this.opacity,
    ...options
  }: PartialOpacity<StationLabelOptions>): StationLabel {
    const label = new StationLabel(this.context, { ...options, opacity });
    this.labels.push(label);
    this.object.add(label.object);
    return label;
  }
}
