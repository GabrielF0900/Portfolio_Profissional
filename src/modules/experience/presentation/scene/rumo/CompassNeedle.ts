import { easeFactor } from "@/shared/math/interpolation";

const AREA_COUNT = 6;
const SECONDS_PER_AREA = 4.2;
const FIRST_CHANGE = 2;
const LONGEST_STEP = 0.04;

/** Diferença entre dois valores que dão a volta, pelo lado mais curto. */
function getShortestDifference(from: number, to: number, period: number): number {
  const half = period / 2;
  return ((((to - from + half) % period) + period) % period) - half;
}

/** Agulha com peso: passa do ponto, volta e para na próxima área. */
export class CompassNeedle {
  angle = 2.2;
  /** Área acesa, de 0 a 6, com os valores do meio durante a troca. */
  activeArea = 0;
  private velocity = 0;
  private targetArea = 0;
  private nextChange = FIRST_CHANGE;

  update(time: number, deltaSeconds: number, prefersReducedMotion: boolean): void {
    if (!prefersReducedMotion && time > this.nextChange) {
      this.nextChange = time + SECONDS_PER_AREA;
      this.targetArea = (this.targetArea + 1) % AREA_COUNT;
    }
    const targetAngle = (this.targetArea * Math.PI) / 3 + Math.PI / 3 - Math.PI / 2;
    this.swing(targetAngle, Math.min(deltaSeconds, LONGEST_STEP));
    if (prefersReducedMotion) this.angle = targetAngle;

    const areaDifference = getShortestDifference(this.activeArea, this.targetArea, AREA_COUNT);
    this.activeArea =
      (this.activeArea + areaDifference * easeFactor(deltaSeconds, 2.4) + AREA_COUNT) % AREA_COUNT;
  }

  private swing(targetAngle: number, stepSeconds: number): void {
    const difference = getShortestDifference(this.angle, targetAngle, 2 * Math.PI);
    this.velocity += (difference * 5.5 - this.velocity * 2.3) * stepSeconds;
    this.angle += this.velocity * stepSeconds;
  }
}
