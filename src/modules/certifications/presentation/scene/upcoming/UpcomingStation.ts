import { Group, type Matrix4 } from "three";
import { createMetalMaterial, createMetalMesh } from "@/shared/three/station/metal";
import {
  OrbitalStation,
  type DetailTarget,
  type StationFrame,
} from "@/shared/three/station/OrbitalStation";
import type { StationContext } from "@/shared/three/station/station-context";
import { CredentialBadge, type CredentialBadgeOptions } from "../satellite/CredentialBadge";
import { createAchievementHalo } from "../satellite/satellite-lights";
import { createBeamParts, createScaffoldingParts } from "./scaffolding-parts";
import { WeldingArm } from "./WeldingArm";

export interface UpcomingCertification {
  badge: Pick<CredentialBadgeOptions, "slug" | "image">;
  title: string;
  detail: string;
}

interface Workshop {
  x: number;
  side: -1 | 1;
  badge: CredentialBadge;
  arm: WeldingArm;
}

const CLICKABLE_OPACITY = 0.6;
const BADGE_X = 0.52;
const BADGE_Y = 0.1;
const BADGE_SIZE = 0.74;
const STILL_PROGRESS = 0.55;

/** Próximas certificações: dois selos em um estaleiro, ainda sendo montados. */
export class UpcomingStation extends OrbitalStation {
  private readonly shipyard = new Group();
  private readonly workshops: readonly Workshop[];

  constructor(
    context: StationContext,
    placement: Matrix4,
    certifications: readonly [UpcomingCertification, UpcomingCertification],
  ) {
    super(context, placement);
    const { opacity } = this;
    const metal = createMetalMaterial(context, opacity);
    this.workshops = certifications.map(({ badge, title, detail }, index) => {
      const side = index === 0 ? -1 : 1;
      const x = side * BADGE_X;
      this.addLabel({ title, detail, position: [x, -0.6, 0.2], width: 0.84 });
      return {
        x,
        side,
        arm: new WeldingArm(context, opacity, metal, x, side),
        badge: new CredentialBadge(context, opacity, {
          ...badge,
          shape: "hexagon",
          position: [x, BADGE_Y, 0],
          size: [BADGE_SIZE, BADGE_SIZE],
          isUnderConstruction: true,
        }),
      };
    });
    const scaffolding = this.workshops.flatMap(({ x }) => createScaffoldingParts(x));
    this.shipyard.add(
      createMetalMesh([...scaffolding, ...createBeamParts()], metal),
      ...this.workshops.flatMap(({ x, badge, arm }) => [
        createAchievementHalo(context, opacity, {
          position: [x, BADGE_Y, -0.16],
          size: 1.1,
          color: [0.3, 0.62, 1],
        }),
        badge.object,
        arm.object,
      ]),
    );
    this.object.add(this.shipyard);
  }

  override get detailTargets(): readonly DetailTarget[] {
    if (this.opacity.value <= CLICKABLE_OPACITY) return [];
    return this.workshops.map(({ badge }) => badge.target);
  }

  protected animate(frame: StationFrame): void {
    const { time, prefersReducedMotion } = frame;
    const motion = prefersReducedMotion ? 0 : 1;
    this.shipyard.rotation.set(
      Math.sin(time * 0.37) * 0.04 * motion,
      Math.sin(time * 0.27) * 0.1 * motion,
      0,
    );
    this.shipyard.position.y = Math.sin(time * 0.5) * 0.012 * motion;
    this.workshops.forEach(({ x, side, badge, arm }, index) => {
      const progress = prefersReducedMotion
        ? STILL_PROGRESS
        : 0.6 + 0.24 * Math.sin(time * 0.35 + index * 1.9);
      const weldingOffset = (0.1 + 0.13 * Math.sin(time * 1.1 + index)) * motion - 0.02;
      badge.printProgress = progress;
      badge.update(frame);
      arm.reach(x + side * weldingOffset, BADGE_Y + (progress - 0.5) * BADGE_SIZE);
    });
  }
}
