import { MathUtils } from "three";
import { clamp, easeFactor, smootherStep } from "@/shared/math/interpolation";
import type { FrameContext, Viewport } from "@/shared/three/frame-context";
import { CodeParticles, type CodeParticlesOptions } from "./code-particles/CodeParticles";
import { NamePlate } from "./name-lettering/NamePlate";

/** Distância do plano em que o código e o nome são desenhados. */
const SCREEN_PLANE_DISTANCE = 5;
/** O código termina de aparecer um pouco antes do fim, para ser lido inteiro. */
const CODE_COMPLETE_AT = 0.92;
const NAME_SECONDS = 2.6;

export interface OpeningView {
  /** De 0 a 1: o código aparece. Completo, ele se transforma no nome. */
  loadingProgress: number;
  /** Segundos desde a partida, ou null antes dela. */
  secondsSinceDeparture: number | null;
}

/** Abertura: o carregamento real conduz o código, o nome e a formação do planeta. */
export class OpeningScene {
  readonly particles: CodeParticles;
  readonly namePlate: NamePlate;
  private nameOpacity = 0;
  private nameProgress = 0;

  constructor(options: CodeParticlesOptions) {
    this.particles = new CodeParticles(options);
    this.namePlate = new NamePlate(options.viewport);
  }

  get isNameFormed(): boolean {
    return this.nameProgress >= 1;
  }

  resize(viewport: Viewport): void {
    this.particles.resize(viewport);
    this.namePlate.resize(viewport);
  }

  update(frame: FrameContext, view: OpeningView, centerOffset: { x: number; y: number }): void {
    if (view.secondsSinceDeparture === null) this.formName(frame, view.loadingProgress);
    else this.formPlanet(frame, view.secondsSinceDeparture);
    this.placeParticles(frame, centerOffset);
  }

  /**
   * O nome só começa depois de tudo carregado e anda no próprio tempo. Assim nenhuma cena
   * em preparo disputa o processador com as partículas.
   */
  private formName(frame: FrameContext, loadingProgress: number): void {
    const { uniforms } = this.particles;
    if (loadingProgress >= 1) {
      const step = frame.prefersReducedMotion ? 1 : frame.deltaSeconds / NAME_SECONDS;
      this.nameProgress = Math.min(1, this.nameProgress + step);
    }
    this.nameOpacity +=
      (Number(this.isNameFormed) - this.nameOpacity) * easeFactor(frame.deltaSeconds, 2.6);

    uniforms.uCodeReveal.value = clamp(loadingProgress / CODE_COMPLETE_AT);
    uniforms.uNameProgress.value = frame.prefersReducedMotion ? 1 : this.nameProgress;
    uniforms.uNameSharpness.value = smootherStep((this.nameOpacity - 0.7) / 0.3);
    this.namePlate.opacity = this.nameOpacity;
  }

  private formPlanet(frame: FrameContext, secondsSinceDeparture: number): void {
    const { uniforms } = this.particles;
    const progress = clamp(secondsSinceDeparture / (frame.prefersReducedMotion ? 0.8 : 5.4));
    this.nameOpacity = Math.max(0, this.nameOpacity - frame.deltaSeconds * 1.9);

    uniforms.uPlanetProgress.value = frame.prefersReducedMotion
      ? smootherStep(progress)
      : progress;
    uniforms.uNameSharpness.value = 0;
    this.namePlate.opacity = this.nameOpacity;
  }

  private placeParticles(
    { camera, viewport, pixelScale }: FrameContext,
    centerOffset: { x: number },
  ): void {
    const { uniforms } = this.particles;
    const halfHeight =
      SCREEN_PLANE_DISTANCE * Math.tan(MathUtils.degToRad(camera.fov / 2));
    uniforms.uScreenPlane.value.set(halfHeight, -centerOffset.x, SCREEN_PLANE_DISTANCE);
    uniforms.uPlanetPointScale.value = clamp(3.4 / camera.position.length(), 0.8, 1.9);
    uniforms.uInverseAspect.value = 1 / viewport.aspect;
    uniforms.uPixelScale.value = Math.max(1, pixelScale) * 1.2;
  }
}
