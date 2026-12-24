import { Group, type Matrix4 } from "three";
import { createLightDust } from "@/shared/three/station/light-dust";
import {
  OrbitalStation,
  type DetailTarget,
  type StationFrame,
} from "@/shared/three/station/OrbitalStation";
import type { StationContext } from "@/shared/three/station/station-context";
import { createAchievementHalo } from "../satellite/satellite-lights";
import { SpaceTelescope } from "../telescope/SpaceTelescope";
import { CertificateCard, type CertificateCardData } from "./CertificateCard";
import { createCollectionTrail } from "./collection-trail";
import collectionDust from "./shaders/collection-dust.chunk.glsl";

const CLICKABLE_OPACITY = 0.6;
/** Radianos por segundo que os certificados andam na órbita. */
const ORBIT_SPEED = 0.055;
const FIRST_ANGLE = 0.25;
const TELESCOPE_Y = 0.14;

/** Demais certificados, em órbita do telescópio James Webb. */
export class CollectionStation extends OrbitalStation {
  private readonly telescope = new Group();
  private readonly cards: readonly CertificateCard[];
  private orbitAngle = FIRST_ANGLE;

  constructor(
    context: StationContext,
    placement: Matrix4,
    certificates: readonly CertificateCardData[],
  ) {
    super(context, placement);
    const { opacity } = this;
    this.telescope.add(new SpaceTelescope(context, opacity).object);
    this.telescope.scale.setScalar(1.14);
    this.telescope.rotation.x = 0.13;
    this.cards = certificates.map((data, index) => new CertificateCard(context, opacity, data, index));
    this.object.add(
      createAchievementHalo(context, opacity, {
        position: [0, 0.1, -0.75],
        size: 1.7,
        color: [0.45, 0.72, 1],
      }),
      this.telescope,
      createCollectionTrail(context, opacity),
      ...this.cards.map(({ object }) => object),
      createLightDust(context, {
        motion: collectionDust,
        count: context.isCompact ? 24 : 60,
        color: [0.5, 0.8, 1],
        size: 7,
        opacity,
      }),
    );
  }

  override get detailTargets(): readonly DetailTarget[] {
    return this.opacity.value > CLICKABLE_OPACITY ? this.cards.map(({ target }) => target) : [];
  }

  protected animate(frame: StationFrame): void {
    const { time, deltaSeconds, prefersReducedMotion, focusedDetail } = frame;
    const motion = prefersReducedMotion ? 0 : 1;
    /* a órbita espera enquanto a pessoa aponta para um certificado */
    if (focusedDetail === null) this.orbitAngle += deltaSeconds * ORBIT_SPEED * motion;
    this.telescope.rotation.y = -0.62 + Math.sin(time * 0.16) * 0.3 * motion;
    this.telescope.rotation.z = Math.sin(time * 0.23) * 0.035 * motion;
    this.telescope.position.y = TELESCOPE_Y + Math.sin(time * 0.4) * 0.01 * motion;
    this.cards.forEach((card, index) =>
      card.update(frame, this.orbitAngle + (index / this.cards.length) * 2 * Math.PI),
    );
  }
}
