import { Group, type IUniform } from "three";
import { easeFactor, smootherStep } from "@/shared/math/interpolation";
import type { FrameContext } from "@/shared/three/frame-context";
import { ScreenCover } from "./ScreenCover";

export interface DescentView {
  /** A câmera está descendo do espaço para as nuvens. */
  isDescending: boolean;
  /** Distância da câmera ao centro da Terra, em raios do planeta. */
  distance: number;
  isVeiled: boolean;
}

/** O calor aparece ao entrar na atmosfera e some antes das nuvens. */
function getReentryHeat(distance: number): number {
  return (
    smootherStep((1.42 - distance) / 0.18) * (1 - smootherStep((1.1 - distance) / 0.07))
  );
}

/** Calor da reentrada e nuvens que escondem a troca entre o espaço e a Terra. */
export class DescentEffects {
  readonly object = new Group();
  private readonly glow: ScreenCover;
  private readonly veil: ScreenCover;

  constructor(time: IUniform<number>) {
    this.glow = ScreenCover.createReentryGlow(time);
    this.veil = ScreenCover.createCloudVeil(time);
    this.object.add(this.glow.object, this.veil.object);
  }

  get isVisible(): boolean {
    return this.glow.object.visible || this.veil.object.visible;
  }

  update({ deltaSeconds, viewport, prefersReducedMotion }: FrameContext, view: DescentView): void {
    const heat = view.isDescending ? getReentryHeat(view.distance) : 0;
    this.glow.approach(heat, easeFactor(deltaSeconds, 3), viewport.aspect);

    const movingSpeed = view.isVeiled ? 3 : 1.5;
    const speed = prefersReducedMotion ? 9 : movingSpeed;
    const ease = 1 - Math.exp(-deltaSeconds * speed);
    this.veil.approach(Number(view.isVeiled), ease, viewport.aspect);
  }
}
