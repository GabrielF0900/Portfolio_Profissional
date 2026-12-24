import { clamp, lerp, smootherStep, smoothStep } from "@/shared/math/interpolation";
import { BLOOD_MOON_INDEX, moonPhasesData } from "./moon-phases-data";

const SECONDS_PER_PHASE = 5.5;
const SECONDS_ON_BLOOD_MOON = 11;
const SECONDS_ON_CHOSEN_PHASE = 16;
const PHASE_TOLERANCE = 0.012;

/** Fases da Lua e eclipse. Só faz contas: quem desenha é a classe Moon. */
export class MoonCycle {
  private index = 1;
  private position = moonPhasesData[1].cyclePosition;
  private distanceToPhase = 0;
  /** De 0 a 1 a sombra da Terra entra na Lua; de 1 a 2, ela sai. */
  private eclipse = 0;
  private secondsUntilNext = 0;

  get phaseIndex(): number {
    return this.index;
  }

  /** Vazio enquanto a Lua caminha de uma fase para outra. */
  get visibleName(): string {
    if (Math.abs(this.distanceToPhase) > 0.05) return "";
    const isEclipseUnderway =
      this.eclipse > 1 || (this.index === BLOOD_MOON_INDEX && this.eclipse < 0.62);
    return isEclipseUnderway ? "Eclipse lunar" : moonPhasesData[this.index].name;
  }

  get lightAngle(): number {
    return this.position * 2 * Math.PI;
  }

  get isEclipsed(): boolean {
    return this.eclipse > 0;
  }

  /** Posição horizontal da sombra da Terra, em raios da Lua. */
  get shadowOffset(): number {
    return this.eclipse <= 1
      ? lerp(3.95, 0.35, smootherStep(this.eclipse))
      : lerp(0.35, -3.95, smootherStep(this.eclipse - 1));
  }

  get redness(): number {
    return this.eclipse <= 1
      ? smoothStep((this.eclipse - 0.55) / 0.4)
      : smoothStep((1.45 - this.eclipse) / 0.4);
  }

  choosePhase(index: number): void {
    this.index = index;
    this.secondsUntilNext = SECONDS_ON_CHOSEN_PHASE;
  }

  /** Mostra uma fase de imediato, sem caminhar até ela. */
  jumpToPhase(index: number): void {
    this.index = index;
    this.position = moonPhasesData[index].cyclePosition;
    this.eclipse = 0;
  }

  /** Retoma o passeio pelas fases. */
  resumeTour(): void {
    if (this.index === BLOOD_MOON_INDEX) this.index++;
    this.secondsUntilNext = 4;
  }

  advanceTour(deltaSeconds: number): void {
    this.secondsUntilNext -= deltaSeconds;
    if (this.secondsUntilNext >= 0) return;
    this.index = (this.index + 1) % moonPhasesData.length;
    this.secondsUntilNext =
      this.index === BLOOD_MOON_INDEX ? SECONDS_ON_BLOOD_MOON : SECONDS_PER_PHASE;
  }

  update(deltaSeconds: number, prefersReducedMotion: boolean): void {
    this.moveTowardsPhase(deltaSeconds, prefersReducedMotion);
    this.updateEclipse(deltaSeconds, prefersReducedMotion);
  }

  private moveTowardsPhase(deltaSeconds: number, isInstant: boolean): void {
    const target = moonPhasesData[this.index].cyclePosition;
    /* sempre pelo lado mais curto do ciclo */
    let distance = ((((target - this.position + 0.5) % 1) + 1) % 1) - 0.5;
    const mustFinishEclipse = this.eclipse > 0 && this.index !== BLOOD_MOON_INDEX;
    if (mustFinishEclipse) distance = 0;

    const maximumStep = deltaSeconds * 0.075;
    const step = isInstant
      ? distance
      : clamp(distance, -maximumStep, maximumStep) * Math.min(1, 0.25 + Math.abs(distance) * 14);
    this.position = (this.position + step + 1) % 1;
    this.distanceToPhase = distance;
  }

  /** O eclipse só começa com a Lua cheia. */
  private updateEclipse(deltaSeconds: number, isInstant: boolean): void {
    if (this.index === BLOOD_MOON_INDEX) {
      if (Math.abs(this.distanceToPhase) < PHASE_TOLERANCE) {
        this.eclipse = Math.min(1, this.eclipse + deltaSeconds / (isInstant ? 0.1 : 4.6));
      }
    } else if (this.eclipse > 0) {
      this.eclipse += deltaSeconds / (isInstant ? 0.1 : 4.2);
      if (this.eclipse >= 2) this.eclipse = 0;
    }
  }
}
