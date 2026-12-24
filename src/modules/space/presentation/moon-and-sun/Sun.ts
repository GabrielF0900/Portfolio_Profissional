import { MathUtils, Vector2, Vector3 } from "three";
import { clamp, smoothStep } from "@/shared/math/interpolation";
import type { FrameContext } from "@/shared/three/frame-context";
import type { SpaceUniforms } from "../space-uniforms";
import { createCelestialDisc } from "./create-celestial-disc";
import sunFragment from "./shaders/sun.frag.glsl";

const COMFORT_ANGLE = 20;
const WIDE_RADIUS = 0.082;
const NARROW_RADIUS = { corner: 0.046, horizon: 0.062 };

/** No canto da tela, enquanto a pessoa explora, ou no lugar exato, nascendo atrás do planeta. */
export type SunSetting = keyof typeof NARROW_RADIUS;

/** O Sol aparece na direção de onde vem a luz do planeta, com coroa e erupções. */
export class Sun {
  readonly object;
  private readonly uniforms;
  private readonly space: SpaceUniforms;
  private readonly direction = new Vector3();
  private presence = 0;
  private setting: SunSetting = "corner";

  constructor(space: SpaceUniforms) {
    this.space = space;
    this.uniforms = {
      uTime: space.uTime,
      uNoise: space.uNoise,
      uCenter: { value: new Vector2() },
      uRadius: { value: WIDE_RADIUS },
      uAspect: { value: 1.6 },
      uOpacity: { value: 0 },
      uFlare: { value: 0 },
      uEarthDirection: { value: new Vector2(-1, 0) },
    };
    this.object = createCelestialDisc(this.uniforms, sunFragment, 9);
    this.object.renderOrder = 29;
  }

  /** Centro na tela, de -1 a 1. */
  get screenPosition(): Vector2 {
    return this.uniforms.uCenter.value;
  }

  get radius(): number {
    return this.uniforms.uRadius.value;
  }

  setFlare(intensity: number, earthDirection: Vector2): void {
    this.uniforms.uFlare.value = intensity;
    this.uniforms.uEarthDirection.value.copy(earthDirection);
  }

  /** Sem lugar, o Sol se apaga onde está. */
  update({ camera, viewport, deltaSeconds }: FrameContext, setting: SunSetting | null): void {
    if (setting && this.presence === 0) this.setting = setting;
    const isVisible = setting === this.setting;
    this.uniforms.uAspect.value = viewport.aspect;
    this.uniforms.uRadius.value = viewport.isNarrow
      ? NARROW_RADIUS[this.setting]
      : WIDE_RADIUS;
    this.placeOnScreen(camera, viewport.aspect, viewport.isNarrow);

    this.presence = clamp(this.presence + deltaSeconds * (isVisible ? 0.5 : -1.4));
    this.uniforms.uOpacity.value = smoothStep(this.presence);
    this.object.visible = this.presence > 0.004;
  }

  /** Usa a direção verdadeira. Longe do centro, encurta o ângulo para o Sol caber na tela. */
  private placeOnScreen(
    camera: FrameContext["camera"],
    aspect: number,
    isNarrow: boolean,
  ): void {
    const { direction } = this;
    direction.copy(this.space.uSunDirection.value).transformDirection(camera.matrixWorldInverse);
    const angle = MathUtils.radToDeg(Math.acos(clamp(-direction.z, -1, 1)));
    const shortened =
      angle < COMFORT_ANGLE ? angle : COMFORT_ANGLE + (angle - COMFORT_ANGLE) * 0.045;
    const distance =
      Math.tan(MathUtils.degToRad(shortened)) / Math.tan(MathUtils.degToRad(camera.fov / 2));
    const length = Math.hypot(direction.x, direction.y) || 1;
    const projection = camera.projectionMatrix.elements;

    const x = ((direction.x / length) * distance) / aspect - projection[8];
    const y = (direction.y / length) * distance - projection[9];
    if (this.setting === "horizon") this.uniforms.uCenter.value.set(x, y);
    else {
      this.uniforms.uCenter.value.set(
        clamp(x, 0.8, isNarrow ? 0.8 : 0.87),
        clamp(y, 0.34, isNarrow ? 0.72 : 0.48),
      );
    }
  }
}
