import { Mesh, PlaneGeometry, ShaderMaterial, type IUniform } from "three";
import { smootherStep } from "@/shared/math/interpolation";
import fiberTunnelFragment from "./shaders/fiber-tunnel.frag.glsl";
import screenVertex from "./shaders/screen.vert.glsl";

/** Raio em que a boca da fibra já saiu da tela, em meias alturas. */
const OPEN_MOUTH = 2.6;
const GONE_MOUTH = 2.55;

/** Dentro da fibra óptica: a câmera viaja com os dados, até a boca se abrir sobre a cidade. */
export class FiberTunnel {
  readonly object: Mesh<PlaneGeometry, ShaderMaterial>;

  constructor(time: IUniform<number>) {
    this.object = new Mesh(
      new PlaneGeometry(2, 2),
      new ShaderMaterial({
        transparent: true,
        depthTest: false,
        depthWrite: false,
        uniforms: {
          uTime: time,
          uOpacity: { value: 0 },
          uMouth: { value: 0 },
          uFlash: { value: 0 },
          uAspect: { value: 1.6 },
        },
        vertexShader: screenVertex,
        fragmentShader: fiberTunnelFragment,
      }),
    );
    this.object.renderOrder = 60;
    this.object.visible = false;
  }

  /** Nada atrás da fibra aparece, então o resto da cena não precisa ser desenhado. */
  get coversScreen(): boolean {
    const { uOpacity, uMouth } = this.object.material.uniforms;
    return this.object.visible && uOpacity.value > 0.999 && uMouth.value < 0.003;
  }

  /** `seconds` é o tempo da saída, ou null fora dela. */
  update(seconds: number | null, aspect: number): void {
    this.object.visible = false;
    if (seconds === null) return;
    const during = (from: number, to: number) => smootherStep((seconds - from) / (to - from));
    const { uOpacity, uMouth, uFlash, uAspect } = this.object.material.uniforms;
    uOpacity.value = during(3.1, 3.9);
    uMouth.value = during(6.9, 9.6) * OPEN_MOUTH;
    uFlash.value = during(3, 3.9) * (1 - during(3.9, 5));
    uAspect.value = aspect;
    this.object.visible = uOpacity.value > 0.004 && uMouth.value < GONE_MOUTH;
  }
}
