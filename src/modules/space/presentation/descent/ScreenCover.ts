import {
  AdditiveBlending,
  Mesh,
  NormalBlending,
  PlaneGeometry,
  ShaderMaterial,
  type IUniform,
} from "three";
import cloudVeilFragment from "./shaders/cloud-veil.frag.glsl";
import reentryGlowFragment from "./shaders/reentry-glow.frag.glsl";
import screenCoverVertex from "./shaders/screen-cover.vert.glsl";

/** Efeito que cobre a tela inteira, na frente da cena. */
export class ScreenCover {
  readonly object: Mesh<PlaneGeometry, ShaderMaterial>;
  private readonly strength: IUniform<number>;
  private readonly aspect = { value: 1.6 };

  private constructor(
    fragmentShader: string,
    uniforms: Record<string, IUniform>,
    strength: IUniform<number>,
    options: { isGlow: boolean; renderOrder: number },
  ) {
    this.strength = strength;
    this.object = new Mesh(
      new PlaneGeometry(2, 2),
      new ShaderMaterial({
        uniforms: { ...uniforms, uAspect: this.aspect },
        transparent: true,
        depthTest: false,
        depthWrite: false,
        blending: options.isGlow ? AdditiveBlending : NormalBlending,
        vertexShader: screenCoverVertex,
        fragmentShader,
      }),
    );
    this.object.frustumCulled = false;
    this.object.renderOrder = options.renderOrder;
    this.object.visible = false;
  }

  /** Nuvens que passam pela câmera entre a órbita e o mar. */
  static createCloudVeil(time: IUniform<number>): ScreenCover {
    const density = { value: 0 };
    return new ScreenCover(cloudVeilFragment, { uTime: time, uDensity: density }, density, {
      isGlow: false,
      renderOrder: 20,
    });
  }

  /** Ar quente nas bordas da tela, por um instante, na entrada da atmosfera. */
  static createReentryGlow(time: IUniform<number>): ScreenCover {
    const intensity = { value: 0 };
    return new ScreenCover(reentryGlowFragment, { uTime: time, uIntensity: intensity }, intensity, {
      isGlow: true,
      renderOrder: 19,
    });
  }

  approach(target: number, ease: number, aspect: number): void {
    this.strength.value += (target - this.strength.value) * ease;
    this.aspect.value = aspect;
    this.object.visible = this.strength.value > 0.01;
  }
}
