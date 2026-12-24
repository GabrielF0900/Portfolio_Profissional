import { MathUtils, Vector2, Vector3, type Texture } from "three";
import { clamp, easeFactor, smoothStep } from "@/shared/math/interpolation";
import { createCelestialDisc } from "../moon-and-sun/create-celestial-disc";
import type { Planet } from "./planets-data";
import planetFragment from "./shaders/planet.frag.glsl";

/** Lugar e tamanho em fração da tela: o centro é (0, 0) e as bordas são -1 e 1. */
export interface DiscPlacement {
  x: number;
  y: number;
  radius: number;
}

const GLOW_EXTENT = 1.35;
/** Os anéis vão até 2,27 raios. */
const RINGS_EXTENT = 2.4;
/** O polo norte pende um pouco para a câmera. É o que abre os anéis de Saturno. */
const POLE_TOWARDS_CAMERA = 0.36;
const RELIEF: Partial<Record<Planet["id"], number>> = { mercury: 3.4, mars: 2.2 };
/** Entra crescendo de leve até o tamanho certo. */
const ENTRANCE_SCALE = 0.82;

/** Um planeta desenhado direto na tela, com luz, relevo, atmosfera e anéis. */
export class PlanetDisc {
  readonly object;
  private readonly uniforms;
  private presence = 0;

  constructor(
    readonly planet: Planet,
    map: Texture,
    renderOrder: number,
  ) {
    this.uniforms = {
      uPlanetMap: { value: map },
      uCenter: { value: new Vector2() },
      uRadius: { value: 0.1 },
      uAspect: { value: 1.6 },
      uOpacity: { value: 0 },
      uTurn: { value: 0 },
      uRelief: { value: RELIEF[planet.id] ?? 0 },
      uAxis: {
        value: new Vector2(MathUtils.degToRad(-planet.axialTilt), POLE_TOWARDS_CAMERA),
      },
      uHaloColor: { value: new Vector3(...planet.haloColor) },
      uLightDirection: { value: new Vector3(0.8, 0.3, 0.5).normalize() },
    };
    this.object = createCelestialDisc(
      this.uniforms,
      planetFragment,
      planet.hasRings ? RINGS_EXTENT : GLOW_EXTENT,
    );
    if (planet.hasRings) this.object.material.defines.HAS_RINGS = "";
    this.object.renderOrder = renderOrder;
    this.object.visible = false;
  }

  get isHidden(): boolean {
    return this.presence === 0;
  }

  /** Ponto logo abaixo do planeta, para a legenda, ou null se ele não estiver à vista. */
  get labelAnchor(): { x: number; y: number } | null {
    if (this.presence < 0.5) return null;
    const { x, y } = this.uniforms.uCenter.value;
    return { x, y: y - this.uniforms.uRadius.value * (this.planet.hasRings ? 1.3 : 1) };
  }

  /** `intensity` acompanha o brilho do céu. Sem lugar, o planeta se apaga onde está. */
  update(
    deltaSeconds: number,
    aspect: number,
    placement: DiscPlacement | null,
    { intensity = 1, speed = 0.9 }: { intensity?: number; speed?: number } = {},
  ): void {
    const { uniforms } = this;
    this.presence = clamp(this.presence + deltaSeconds * (placement ? speed : -speed * 1.6));
    uniforms.uAspect.value = aspect;
    uniforms.uTurn.value -= (deltaSeconds * this.planet.spin) / 60;
    uniforms.uOpacity.value = smoothStep(this.presence) * intensity;
    this.object.visible = uniforms.uOpacity.value > 0.004;
    if (!placement) return;
    uniforms.uCenter.value.set(placement.x, placement.y);
    const target = placement.radius;
    if (this.presence < 0.05) uniforms.uRadius.value = target * ENTRANCE_SCALE;
    uniforms.uRadius.value +=
      (target - uniforms.uRadius.value) * easeFactor(deltaSeconds, 2.2);
  }
}
