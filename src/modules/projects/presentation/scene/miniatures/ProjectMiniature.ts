import { Group } from "three";
import { clamp, smoothStep } from "@/shared/math/interpolation";
import { disableFrustumCulling } from "@/shared/three/disable-frustum-culling";
import { createLightPlane } from "@/shared/three/station/light-plane";
import { createMetalMaterial, createMetalMesh } from "@/shared/three/station/metal";
import type { StationFrame } from "@/shared/three/station/OrbitalStation";
import type { StationContext } from "@/shared/three/station/station-context";
import type { MiniatureAnimation } from "./miniature-recipe";
import { MiniatureCaption, type MiniatureCaptionText } from "./MiniatureCaption";
import { getMiniatureRecipe } from "./recipes-by-project";
import miniatureBase from "./shaders/miniature-base.chunk.glsl";

export interface MiniatureProject extends MiniatureCaptionText {
  slug: string;
}

const APPEARANCE_SPEED = 1.7;
const REDUCED_MOTION_SPEED = 6;
const DISAPPEARANCE_SPEED = 3.2;
/** Instante em que toda miniatura já mostra o que faz, para quem pede menos movimento. */
const STILL_TIME = 3.2;

/** Cena pequena que mostra o que um projeto faz, com a legenda embaixo. */
export class ProjectMiniature {
  readonly object = new Group();
  private readonly model = new Group();
  private readonly opacity = { value: 0 };
  private readonly caption: MiniatureCaption;
  private readonly animate: MiniatureAnimation;
  private presence = 0;
  private secondsOnStage = 0;

  constructor(context: StationContext, { slug, title, caption }: MiniatureProject) {
    const { opacity } = this;
    const metal = createMetalMaterial(context, opacity);
    this.animate = getMiniatureRecipe(slug)((parts, at = [0, 0, 0]) => {
      const part = createMetalMesh(parts, metal);
      part.position.set(...at);
      this.model.add(part);
      return part;
    });

    const base = createLightPlane(context, {
      shape: miniatureBase,
      color: [0.32, 0.62, 1],
      size: [2.7, 2.7],
      opacity,
      renderOrder: 3.2,
    });
    base.position.y = -0.74;
    base.rotation.x = -Math.PI / 2;
    this.model.add(base);
    this.caption = new MiniatureCaption({ title, caption }, context.fontFamily, opacity);
    this.object.add(this.model, this.caption.object);
    this.object.visible = false;
    disableFrustumCulling(this.object);
  }

  update(frame: StationFrame, isOnStage: boolean, stationOpacity: number): void {
    const { deltaSeconds, prefersReducedMotion, viewport, time } = frame;
    if (this.presence === 0) this.secondsOnStage = 0;
    const entrySpeed = prefersReducedMotion ? REDUCED_MOTION_SPEED : APPEARANCE_SPEED;
    this.presence = clamp(
      this.presence + deltaSeconds * (isOnStage ? entrySpeed : -DISAPPEARANCE_SPEED),
    );
    this.object.visible = this.presence > 0;
    if (!this.object.visible) return;

    this.secondsOnStage += deltaSeconds;
    const entry = smoothStep(this.presence);
    this.opacity.value = entry * stationOpacity;
    this.caption.setLayout(viewport.isNarrow);
    this.animate(prefersReducedMotion ? STILL_TIME : this.secondsOnStage, deltaSeconds);

    this.model.scale.setScalar((viewport.isNarrow ? 0.47 : 0.52) * (0.8 + 0.2 * entry));
    const sway = prefersReducedMotion ? 0 : Math.sin(time * 0.9) * 0.01;
    this.model.position.set(0, (viewport.isNarrow ? 0.13 : 0.12) + sway, 0.12);
    const turn = prefersReducedMotion ? -0.28 : Math.sin(this.secondsOnStage * 0.42 - 0.7) * 0.46;
    this.model.rotation.set(0.16, turn, 0);
  }
}
