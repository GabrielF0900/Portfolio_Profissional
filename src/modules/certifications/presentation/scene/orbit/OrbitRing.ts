import { Group, Matrix4, Mesh, ShaderMaterial, TorusGeometry } from "three";
import { smoothStep } from "@/shared/math/interpolation";
import { additiveMaterialOptions } from "@/shared/three/additive-material-options";
import type { StationContext } from "@/shared/three/station/station-context";
import {
  ORBIT_RADIUS,
  orbitCenterAxis,
  orbitNormal,
  orbitTravelAxis,
} from "../constellation-layout";
import orbitRingFragment from "./shaders/orbit-ring.frag.glsl";
import orbitRingVertex from "./shaders/orbit-ring.vert.glsl";
import ringGlow from "./shaders/ring-glow.chunk.glsl";
import ringLine from "./shaders/ring-line.chunk.glsl";

export interface OrbitRingView {
  /** Presença da seção, de 0 a 1. */
  presence: number;
  isAtOverview: boolean;
  /** Apaga a linha atrás do texto, que fica à esquerda em telas largas. */
  hasTextOnLeft: boolean;
}

const RING_SEGMENTS = 420;
const FADE_SPEED = 2;

/** Órbita dos satélites, desenhada em volta do planeta inteiro. */
export class OrbitRing {
  readonly object = new Group();
  private readonly opacity = { value: 0 };
  private readonly textClearance = { value: 0 };
  private dimming = 1;

  constructor(private readonly context: StationContext) {
    this.object.add(this.createRing(0.00055, 6, ringLine), this.createRing(0.0042, 8, ringGlow));
  }

  update(deltaSeconds: number, { presence, isAtOverview, hasTextOnLeft }: OrbitRingView): void {
    const ease = 1 - Math.exp(-deltaSeconds * FADE_SPEED);
    this.dimming += ((isAtOverview ? 1 : 0.75) - this.dimming) * ease;
    this.textClearance.value += (Number(hasTextOnLeft) - this.textClearance.value) * ease;
    this.opacity.value = smoothStep(presence * 2 - 0.6) * this.dimming;
  }

  private createRing(thickness: number, radialSegments: number, color: string): Mesh {
    const geometry = new TorusGeometry(ORBIT_RADIUS, thickness, radialSegments, RING_SEGMENTS);
    geometry.applyMatrix4(new Matrix4().makeBasis(orbitCenterAxis, orbitTravelAxis, orbitNormal));
    const ring = new Mesh(
      geometry,
      new ShaderMaterial({
        ...additiveMaterialOptions,
        uniforms: {
          uTime: this.context.uniforms.uTime,
          uNoise: this.context.uniforms.uNoise,
          uOpacity: this.opacity,
          uTextClearance: this.textClearance,
        },
        vertexShader: orbitRingVertex,
        fragmentShader: color + orbitRingFragment,
      }),
    );
    ring.renderOrder = 3.1;
    return ring;
  }
}
