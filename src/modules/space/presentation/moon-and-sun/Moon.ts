import { Vector2, Vector3, type Texture } from "three";
import { clamp, smoothStep } from "@/shared/math/interpolation";
import type { FrameContext } from "@/shared/three/frame-context";
import type { SpaceUniforms } from "../space-uniforms";
import { createCelestialDisc } from "./create-celestial-disc";
import { MoonCycle } from "./MoonCycle";
import moonFragment from "./shaders/moon.frag.glsl";

/** Lugar e tamanho em fração da tela: o centro é (0, 0) e as bordas são -1 e 1. */
export interface MoonPlacement {
  x: number;
  y: number;
  radius: number;
  /** Fase fixa. Sem ela, a Lua passeia por todas. */
  fixedPhase?: number;
}

const HIDDEN_SHADOW_OFFSET = 99;

export class Moon {
  readonly object;
  readonly cycle = new MoonCycle();
  private readonly uniforms;
  private placement: MoonPlacement | null = null;
  private presence = 0;

  constructor(space: SpaceUniforms, texture: Texture) {
    this.uniforms = {
      uTime: space.uTime,
      uMoonMap: { value: texture },
      uCenter: { value: new Vector2() },
      uRadius: { value: 0.1 },
      uAspect: { value: 1.6 },
      uOpacity: { value: 0 },
      uLightDirection: { value: new Vector3(0, 0, 1) },
      uShadowCenter: { value: new Vector2(9, 0) },
      uEclipse: { value: 0 },
    };
    this.object = createCelestialDisc(this.uniforms, moonFragment, 2.6);
    this.object.renderOrder = 30;
  }

  /** Ponto logo abaixo da Lua, para a legenda, ou null se ela não estiver à vista. */
  get labelAnchor(): { x: number; y: number } | null {
    if (this.presence <= 0.5) return null;
    const { x, y } = this.uniforms.uCenter.value;
    return { x, y: y - this.uniforms.uRadius.value };
  }

  update(frame: FrameContext, target: MoonPlacement | null): void {
    const { deltaSeconds, viewport, prefersReducedMotion } = frame;
    const isInPlace = target !== null && target === this.placement;
    const appearSpeed = prefersReducedMotion ? 4 : 0.55;
    const disappearSpeed = prefersReducedMotion ? 6 : 1.5;
    this.presence = clamp(
      this.presence + deltaSeconds * (isInPlace ? appearSpeed : -disappearSpeed),
    );

    if (target && !isInPlace && this.presence <= 0) this.moveTo(target, prefersReducedMotion);
    if (isInPlace) this.settle(target, deltaSeconds, prefersReducedMotion);

    this.cycle.update(deltaSeconds, prefersReducedMotion);
    this.uniforms.uAspect.value = viewport.aspect;
    this.applyCycle();
  }

  private moveTo(target: MoonPlacement, prefersReducedMotion: boolean): void {
    const drift = prefersReducedMotion ? 0 : 1;
    this.placement = target;
    this.uniforms.uCenter.value.set(target.x + drift * 0.03, target.y - drift * 0.05);
    this.uniforms.uRadius.value = target.radius;
    if (target.fixedPhase === undefined) this.cycle.resumeTour();
    else this.cycle.jumpToPhase(target.fixedPhase);
  }

  private settle(target: MoonPlacement, deltaSeconds: number, prefersReducedMotion: boolean) {
    const center = this.uniforms.uCenter.value;
    const ease = 1 - Math.exp(-deltaSeconds * 0.9);
    center.x += (target.x - center.x) * ease;
    center.y += (target.y - center.y) * ease;
    if (target.fixedPhase === undefined && !prefersReducedMotion) {
      this.cycle.advanceTour(deltaSeconds);
    }
  }

  private applyCycle(): void {
    const { lightAngle, isEclipsed, shadowOffset, redness } = this.cycle;
    this.uniforms.uLightDirection.value
      .set(Math.sin(lightAngle), 0.1 * Math.sin(lightAngle), -Math.cos(lightAngle))
      .normalize();
    this.uniforms.uShadowCenter.value.set(
      isEclipsed ? shadowOffset : HIDDEN_SHADOW_OFFSET,
      isEclipsed ? 0.42 : 0,
    );
    this.uniforms.uEclipse.value = redness;
    this.uniforms.uOpacity.value = smoothStep(this.presence);
    this.object.visible = this.presence > 0.004;
  }
}
