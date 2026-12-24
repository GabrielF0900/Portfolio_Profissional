import { clamp, smoothStep } from "@/shared/math/interpolation";
import type { SymbolFrame } from "../StrengthSymbol";

const BLINK_SECONDS = 0.34;

/** Olhar que acompanha o ponteiro, com pequenos desvios e piscadas, como o de uma pessoa. */
export class EyeMovement {
  readonly gaze = { x: 0, y: 0 };
  private readonly glance = { x: 0, y: 0 };
  private nextGlance = 1;
  private nextBlink = 3;
  private blinkStart = 0;

  update({ time, deltaSeconds, pointer, prefersReducedMotion }: SymbolFrame): void {
    if (time > this.nextGlance) {
      this.nextGlance = time + 1.6 + Math.random() * 2.6;
      this.glance.x = (Math.random() - 0.5) * 0.26;
      this.glance.y = (Math.random() - 0.5) * 0.1;
    }
    if (!prefersReducedMotion && time > this.nextBlink) {
      this.nextBlink = time + 3.4 + Math.random() * 3.6;
      this.blinkStart = time;
    }
    const targetX = clamp(pointer.x * 0.2 + this.glance.x, -0.3, 0.3);
    const targetY = clamp(pointer.y * 0.09 + this.glance.y, -0.11, 0.12);
    const ease = 1 - Math.exp(-deltaSeconds * (prefersReducedMotion ? 20 : 7));
    this.gaze.x += (targetX - this.gaze.x) * ease;
    this.gaze.y += (targetY - this.gaze.y) * ease;
  }

  /** De 0, aberto, a 1, fechado. O olho se abre enquanto a figura se forma. */
  getBlink({ time, formation }: SymbolFrame): number {
    const opening = formation < 0.45 ? 1 - smoothStep((formation - 0.2) / 0.25) : 0;
    const progress = (time - this.blinkStart) / BLINK_SECONDS;
    const blink = progress > 0 && progress < 1 ? Math.sin(progress * Math.PI) : 0;
    return Math.max(opening, blink);
  }
}
