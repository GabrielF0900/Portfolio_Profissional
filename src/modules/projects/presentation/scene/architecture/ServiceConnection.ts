import {
  CatmullRomCurve3,
  Color,
  Mesh,
  ShaderMaterial,
  TubeGeometry,
  Vector3,
  type IUniform,
} from "three";
import { lerp } from "@/shared/math/interpolation";
import { additiveMaterialOptions } from "@/shared/three/additive-material-options";
import type { StationContext } from "@/shared/three/station/station-context";
import type { ArchitectureColor, PlatformPoint } from "../../../domain/project-architecture";
import lightTubeVertex from "@/shared/three/station/shaders/light-tube.vert.glsl";
import { architectureColors } from "./architecture-colors";
import connectionFragment from "./shaders/connection.frag.glsl";
import controlConnection from "./shaders/control-connection.chunk.glsl";
import dataConnection from "./shaders/data-connection.chunk.glsl";

export interface ServiceConnectionOptions {
  from: PlatformPoint;
  to: PlatformPoint;
  isControl: boolean;
}

/** Longe o bastante para o pulso não aparecer. */
const NO_PULSE = -9;
/** A ligação para na borda da base de cada serviço. */
const NODE_RADIUS = 0.15;

function createCurve(from: PlatformPoint, to: PlatformPoint): CatmullRomCurve3 {
  const distance = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const marginX = ((to[0] - from[0]) / distance) * NODE_RADIUS;
  const marginZ = ((to[1] - from[1]) / distance) * NODE_RADIUS;
  const height = 0.05 + distance * 0.1;
  return new CatmullRomCurve3(
    [0, 0.25, 0.5, 0.75, 1].map(
      (progress) =>
        new Vector3(
          lerp(from[0] + marginX, to[0] - marginX, progress),
          0.03 + Math.sin(Math.PI * progress) * height,
          lerp(from[1] + marginZ, to[1] - marginZ, progress),
        ),
    ),
  );
}

const createPulse = () => ({ position: { value: NO_PULSE }, color: { value: new Color() } });

/** Tubo de luz entre dois serviços. Mostra até dois pedidos ao mesmo tempo. */
export class ServiceConnection {
  readonly object: Mesh<TubeGeometry, ShaderMaterial>;
  private readonly curve: CatmullRomCurve3;
  private readonly pulses = [createPulse(), createPulse()];
  private pulseCount = 0;

  constructor(
    { uniforms }: StationContext,
    opacity: IUniform<number>,
    { from, to, isControl }: ServiceConnectionOptions,
  ) {
    const [first, second] = this.pulses;
    this.curve = createCurve(from, to);
    this.object = new Mesh(
      new TubeGeometry(this.curve, 44, isControl ? 0.0055 : 0.0075, 8),
      new ShaderMaterial({
        ...additiveMaterialOptions,
        uniforms: {
          uTime: uniforms.uTime,
          uOpacity: opacity,
          uFirstPulse: first.position,
          uFirstColor: first.color,
          uSecondPulse: second.position,
          uSecondColor: second.color,
        },
        vertexShader: lightTubeVertex,
        fragmentShader: `uniform float uTime;\n${isControl ? controlConnection : dataConnection}${connectionFragment}`,
      }),
    );
    this.object.renderOrder = 5;
  }

  get isIdle(): boolean {
    return this.pulseCount === 0;
  }

  clearPulses(): void {
    this.pulseCount = 0;
    this.pulses.forEach(({ position }) => {
      position.value = NO_PULSE;
    });
  }

  /** Acima de 1, o pedido já chegou e só o rastro continua, até se apagar. */
  showPulse(progress: number, color: ArchitectureColor): void {
    const pulse = this.pulses[Math.min(this.pulseCount, this.pulses.length - 1)];
    pulse.position.value = progress;
    pulse.color.value.setRGB(...architectureColors[color]);
    this.pulseCount += 1;
  }

  getPointAt(progress: number, target: Vector3): void {
    this.curve.getPointAt(progress, target);
  }
}
