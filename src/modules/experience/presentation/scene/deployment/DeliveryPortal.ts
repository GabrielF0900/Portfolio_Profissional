import { Group } from "three";
import type { IUniform, ShaderMaterial } from "three";
import type { Rgb } from "@/shared/three/merge-colored-geometries";
import { createLightDust } from "@/shared/three/station/light-dust";
import { createLightPlane } from "@/shared/three/station/light-plane";
import { createMetalMesh } from "@/shared/three/station/metal";
import type { StationContext } from "@/shared/three/station/station-context";
import { PORTAL_HEIGHT, PORTAL_TURN } from "./portal-layout";
import { createSpinningArcParts } from "./portal-parts";
import portalSparks from "./shaders/portal-sparks.chunk.glsl";
import portalSwirl from "./shaders/portal-swirl.chunk.glsl";

const HIDDEN_RIPPLE = 9;

/** Energia de um portal: ela se agita quando o pacote atravessa. */
export class DeliveryPortal {
  readonly object = new Group();
  private readonly swirl;
  private readonly arcs;

  constructor(
    context: StationContext,
    metal: ShaderMaterial,
    options: { x: number; color: Rgb; opacity: IUniform<number> },
  ) {
    const { x, color, opacity } = options;
    this.swirl = createLightPlane(context, {
      shape: portalSwirl,
      color,
      size: [0.372, 0.372],
      opacity,
    });
    this.arcs = createMetalMesh(createSpinningArcParts(color), metal);
    this.object.add(
      this.swirl,
      this.arcs,
      createLightDust(context, {
        motion: portalSparks,
        count: context.isCompact ? 16 : 38,
        color,
        size: 8,
        opacity,
      }),
    );
    this.object.position.set(x, PORTAL_HEIGHT, 0);
    this.object.rotation.y = PORTAL_TURN;
  }

  /** `secondsSinceCrossing` é negativo antes de o pacote chegar, e null com a cena parada. */
  update(time: number, secondsSinceCrossing: number | null, direction: 1 | -1): void {
    const { uPulse, uRipple } = this.swirl.material.uniforms;
    if (secondsSinceCrossing === null) {
      uPulse.value = 0.2;
      uRipple.value = HIDDEN_RIPPLE;
      this.arcs.rotation.z = direction * time * 0.5;
      return;
    }
    uPulse.value = 0.12 + Math.exp(-((secondsSinceCrossing * 1.5) ** 2));
    uRipple.value = secondsSinceCrossing < 0 ? HIDDEN_RIPPLE : secondsSinceCrossing * 1.1;
    const extraTurn = 1 - Math.exp(-Math.max(secondsSinceCrossing, 0) * 1.6);
    this.arcs.rotation.z = direction * (time * 0.5 + extraTurn * 2.1);
  }
}
