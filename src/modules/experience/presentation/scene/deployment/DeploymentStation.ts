import { Mesh, PlaneGeometry, ShaderMaterial, type Matrix4 } from "three";
import { createImagePanel } from "@/shared/three/station/image-panel";
import { createLightDust } from "@/shared/three/station/light-dust";
import { createLightPlane } from "@/shared/three/station/light-plane";
import { createMetalMaterial, createMetalMesh } from "@/shared/three/station/metal";
import { OrbitalStation, type StationFrame } from "@/shared/three/station/OrbitalStation";
import planeVertex from "@/shared/three/station/shaders/plane.vert.glsl";
import type { StationContext } from "@/shared/three/station/station-context";
import { createTuftTexture } from "@/shared/three/tuft-texture";
import { DeliveryPackage } from "./DeliveryPackage";
import { DeliveryPortal } from "./DeliveryPortal";
import {
  CYCLE_SECONDS,
  getDeliveryGlow,
  getLaunchBeamStrength,
  getOnlineBadgePresence,
  getSecondsSinceCrossing,
  STILL_SECOND,
} from "./deployment-timeline";
import { paintOnlineBadge } from "./paint-delivery-textures";
import { portals } from "./portal-layout";
import { createPortalParts } from "./portal-parts";
import cloudDrizzle from "./shaders/cloud-drizzle.chunk.glsl";
import deliveryCloudFragment from "./shaders/delivery-cloud.frag.glsl";
import launchBeam from "./shaders/launch-beam.chunk.glsl";

const CLOUD_X = portals[3].x;

/** Do código ao deploy: um pacote atravessa quatro portais e chega à nuvem. */
export class DeploymentStation extends OrbitalStation {
  private readonly portals;
  private readonly package;
  private readonly beam;
  private readonly cloud;
  private readonly badge;
  private elapsed = 0;

  constructor(context: StationContext, placement: Matrix4) {
    super(context, placement);
    const { opacity } = this;
    const metal = createMetalMaterial(context, opacity);
    this.portals = portals.map(
      ({ x, color }) => new DeliveryPortal(context, metal, { x, color, opacity }),
    );
    this.package = new DeliveryPackage(context, metal, opacity);
    this.beam = createLightPlane(context, {
      shape: launchBeam,
      color: [1, 0.7, 0.4],
      size: [0.3, 0.62],
      opacity,
    });
    this.beam.position.set(CLOUD_X, 0.36, -0.02);
    this.cloud = this.createCloud();
    this.badge = createImagePanel(
      paintOnlineBadge(context.fontFamily),
      [0.34, 0.105],
      opacity,
      7,
    );
    this.badge.position.set(CLOUD_X, 0.585, 0.02);

    this.object.add(
      createMetalMesh(portals.flatMap(({ x }) => createPortalParts(x)), metal),
      ...this.portals.map(({ object }) => object),
      this.package.object,
      this.beam,
      this.cloud,
      this.badge,
      createLightDust(context, {
        motion: cloudDrizzle,
        count: context.isCompact ? 14 : 34,
        color: [0.55, 0.8, 1],
        size: 7,
        opacity,
      }),
    );
    for (const { x, title, detail } of portals) {
      const position = [x, -0.445, 0.12] as const;
      this.addLabel({ title, detail, position, width: 0.545, textureWidth: 570 });
    }
  }

  override reset(): void {
    super.reset();
    this.elapsed = 0;
  }

  protected animate({ time, deltaSeconds, viewport, prefersReducedMotion }: StationFrame): void {
    /* o ciclo só começa depois que a estação aparece por inteiro */
    if (this.opacity.value > 0.9) this.elapsed += deltaSeconds;
    const second = prefersReducedMotion ? STILL_SECOND : this.elapsed % CYCLE_SECONDS;

    this.package.update(time, second);
    this.portals.forEach((portal, index) =>
      portal.update(
        time,
        prefersReducedMotion ? null : getSecondsSinceCrossing(second, index),
        index % 2 ? -1 : 1,
      ),
    );
    this.beam.material.uniforms.uPulse.value = getLaunchBeamStrength(second);

    const glow = getDeliveryGlow(second);
    this.cloud.material.uniforms.uGlow.value = glow * 1.1;
    this.cloud.position.y = (viewport.isNarrow ? 0.52 : 0.615) + Math.sin(time * 0.6) * 0.01;
    this.cloud.scale.setScalar((viewport.isNarrow ? 0.8 : 1) * (1 + glow * 0.05));

    const badgePresence = prefersReducedMotion ? 1 : getOnlineBadgePresence(second);
    this.badge.material.uniforms.uPresence.value = badgePresence;
    this.badge.position.y = this.cloud.position.y - 0.015;
    this.badge.scale.setScalar(0.7 + 0.3 * badgePresence);
  }

  /** Nuvem em volume: raios de luz percorrem uma textura 3D de tufos. */
  private createCloud(): Mesh<PlaneGeometry, ShaderMaterial> {
    const { context, opacity } = this;
    const cloud = new Mesh(
      new PlaneGeometry(1.06, 0.74),
      new ShaderMaterial({
        uniforms: {
          uTime: context.uniforms.uTime,
          uTufts: { value: createTuftTexture(context.isCompact ? 32 : 48) },
          uOpacity: opacity,
          uGlow: { value: 0 },
        },
        defines: { RAY_STEPS: context.isCompact ? 18 : 26 },
        transparent: true,
        depthWrite: false,
        vertexShader: planeVertex,
        fragmentShader: deliveryCloudFragment,
      }),
    );
    cloud.position.set(CLOUD_X, 0.62, -0.04);
    cloud.renderOrder = 4;
    return cloud;
  }
}
