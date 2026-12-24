import { Points, ShaderMaterial, Vector3, type BufferGeometry, type IUniform } from "three";
import { createGeometry } from "@/shared/three/create-geometry";
import type { SalvadorUniforms } from "../salvador-uniforms";
import splashFragment from "./shaders/splash.frag.glsl";
import splashVertex from "./shaders/splash.vert.glsl";
import whaleBlowFragment from "./shaders/whale-blow.frag.glsl";
import whaleBlowVertex from "./shaders/whale-blow.vert.glsl";

const BLOW_DROPS = 90;

function createRandomValues(count: number): number[] {
  return Array.from({ length: count }, Math.random);
}

/** Gotas cuja trajetória é calculada na placa de vídeo, a partir do instante do impacto. */
abstract class WaterSpray {
  readonly object: Points<BufferGeometry, ShaderMaterial>;
  private readonly origin = { value: new Vector3() };
  private readonly elapsed = { value: 9 };

  protected constructor(
    geometry: BufferGeometry,
    uniforms: Record<string, IUniform>,
    shaders: { vertexShader: string; fragmentShader: string },
  ) {
    this.object = new Points(
      geometry,
      new ShaderMaterial({
        ...shaders,
        uniforms: { ...uniforms, uOrigin: this.origin, uElapsed: this.elapsed },
        transparent: true,
        depthWrite: false,
      }),
    );
    this.object.frustumCulled = false;
    this.object.renderOrder = 2;
    this.object.visible = false;
  }

  /** Mostra o respingo só enquanto ele dura. */
  show(origin: Vector3, elapsed: number, durationSeconds: number): void {
    this.object.visible = elapsed > 0 && elapsed < durationSeconds;
    this.origin.value.copy(origin);
    this.elapsed.value = elapsed;
  }

  hide(): void {
    this.object.visible = false;
  }
}

/** Respingos de um corpo que sai da água ou cai nela. */
export class Splash extends WaterSpray {
  constructor(
    salvador: SalvadorUniforms,
    pixelScale: IUniform<number>,
    { dropCount, strength }: { dropCount: number; strength: number },
  ) {
    super(
      createGeometry({
        position: [createRandomValues(dropCount * 3), 3],
        aDelay: [createRandomValues(dropCount), 1],
      }),
      {
        ...salvador,
        uPixelScale: pixelScale,
        uStrength: { value: strength },
        uHeight: { value: 1 },
      },
      { vertexShader: splashVertex, fragmentShader: splashFragment },
    );
  }
}

/** Esguicho da baleia: vapor que se abre com o vento. */
export class WhaleBlow extends WaterSpray {
  constructor(salvador: SalvadorUniforms, pixelScale: IUniform<number>) {
    super(
      createGeometry({ position: [createRandomValues(BLOW_DROPS * 3), 3] }),
      { ...salvador, uPixelScale: pixelScale },
      { vertexShader: whaleBlowVertex, fragmentShader: whaleBlowFragment },
    );
  }
}
