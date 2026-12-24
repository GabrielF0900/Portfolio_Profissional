import { Quaternion, Vector3 } from "three";
import { advanceFormation } from "../formation";
import { placeAround, VIEWPOINT } from "../salvador-layout";
import type { StrengthSymbol, SymbolFrame } from "./StrengthSymbol";

const DISTANCE = 60;
const VERTICAL_AXIS = new Vector3(0, 1, 0);

export interface StrengthPlacement {
  heading: number;
  elevation: number;
  /** Ajustes para a figura caber acima do texto em tela estreita. */
  narrowScale: number;
  narrowDrop: number;
}

/** Coloca uma figura no céu, de frente para a câmera, e conduz a sua formação. */
export class StrengthDisplay {
  private formation = 0;
  private readonly facing = new Quaternion();
  private readonly turn = new Quaternion();
  private readonly height: number;

  constructor(
    private readonly symbol: StrengthSymbol,
    private readonly placement: StrengthPlacement,
    /** Defasagem do balanço, para as figuras não se moverem juntas. */
    private readonly phase: number,
  ) {
    const { object, scale } = symbol;
    object.position.copy(placeAround(placement.heading, placement.elevation, DISTANCE));
    object.lookAt(VIEWPOINT);
    object.scale.setScalar(scale);
    this.facing.copy(object.quaternion);
    this.height = object.position.y;
  }

  get object() {
    return this.symbol.object;
  }

  reset(): void {
    this.formation = 0;
  }

  update(
    frame: Omit<SymbolFrame, "formation">,
    view: { isAwaited: boolean; isForming: boolean },
  ): void {
    const { deltaSeconds, prefersReducedMotion, pointer, time, viewport } = frame;
    this.formation = advanceFormation(this.formation, {
      ...view,
      deltaSeconds,
      growthSpeed: prefersReducedMotion ? 4 : 0.32,
      shrinkSpeed: 0.42,
    });

    const { object, scale } = this.symbol;
    object.visible = this.formation > 0.002;
    const sway = prefersReducedMotion
      ? 0
      : Math.sin(time * 0.33 + this.phase) * 0.2 + pointer.x * 0.1;
    this.turn.setFromAxisAngle(VERTICAL_AXIS, sway);
    object.quaternion.copy(this.facing).multiply(this.turn);
    const { narrowScale, narrowDrop } = this.placement;
    object.scale.setScalar(scale * (viewport.isNarrow ? narrowScale : 1));
    object.position.y = this.height - (viewport.isNarrow ? narrowDrop : 0);
    if (object.visible) this.symbol.update({ ...frame, formation: this.formation });
  }
}
