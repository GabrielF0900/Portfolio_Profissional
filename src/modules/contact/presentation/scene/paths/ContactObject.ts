import { Group, Object3D, type ShaderMaterial } from "three";
import { clamp, smoothStep } from "@/shared/math/interpolation";
import type { ColoredPart } from "@/shared/three/merge-colored-geometries";
import { createLightPlane, type LightPlane } from "@/shared/three/station/light-plane";
import { createMetalMaterial, createMetalMesh, type SolidMesh } from "@/shared/three/station/metal";
import type { DetailTarget, StationFrame } from "@/shared/three/station/OrbitalStation";
import type { StationContext } from "@/shared/three/station/station-context";
import { StationLabel } from "@/shared/three/station/StationLabel";
import type { ContactPathId } from "../../../domain/contact-path";
import { getCornerPosition, type ContactCorner } from "../contact-layout";
import contactGlowShape from "./shaders/contact-glow.chunk.glsl";

export interface ContactObjectOptions {
  id: ContactPathId;
  title: string;
  detail: string;
  corner: ContactCorner;
  /** Ordem em que o objeto aparece. */
  order: number;
}

const LABEL_Y = -0.47;
const LABEL_WIDTH = 0.9;
const TARGET_SIZE = { halfWidth: 0.44, halfHeight: 0.52 };
/** Quanto cada objeto espera o anterior, em parte da entrada da estação. */
const ENTRANCE_DELAY = 0.28;
const FOCUS_SPEED = 7;
const NARROW_SCALE = 0.8;

/** Objeto 3D de um caminho de contato, com o nome embaixo e um brilho quando apontado. */
export abstract class ContactObject {
  /** Flutua inteiro, com o nome. */
  readonly object = new Group();
  /** Vira de leve para a pessoa. */
  protected readonly body = new Group();
  protected readonly opacity = { value: 0 };
  private readonly metal: ShaderMaterial;
  private readonly glow: LightPlane;
  private readonly label: StationLabel;
  private readonly targetArea = new Object3D();
  private focus = 0;

  constructor(
    protected readonly context: StationContext,
    private readonly options: ContactObjectOptions,
  ) {
    const { title, detail } = options;
    this.metal = createMetalMaterial(context, this.opacity);
    this.glow = createLightPlane(context, {
      shape: contactGlowShape,
      color: [0.3, 0.62, 1],
      size: [1.4, 1.4],
      opacity: this.opacity,
      renderOrder: 3,
    });
    this.glow.position.z = -0.16;
    this.label = new StationLabel(context, {
      title,
      detail,
      position: [0, LABEL_Y, 0.16],
      width: LABEL_WIDTH,
      opacity: this.opacity,
    });
    this.targetArea.position.y = -0.1;
    this.object.add(this.glow, this.body, this.label.object, this.targetArea);
  }

  /** Movimento próprio do objeto. Com pouco movimento, `sway` é 0. */
  protected abstract animate(time: number, sway: number): void;

  get detailTarget(): DetailTarget {
    return { id: this.options.id, object: this.targetArea, ...TARGET_SIZE };
  }

  update(frame: StationFrame, stationOpacity: number): void {
    const { time, deltaSeconds, prefersReducedMotion, focusedDetail } = frame;
    const { isNarrow } = frame.viewport;
    const { id, corner, order } = this.options;
    const sway = prefersReducedMotion ? 0 : 1;
    const isFocused = focusedDetail === id;
    this.focus += (Number(isFocused) - this.focus) * (1 - Math.exp(-deltaSeconds * FOCUS_SPEED));
    this.opacity.value = smoothStep(
      clamp(stationOpacity * (1 + 3 * ENTRANCE_DELAY) - order * ENTRANCE_DELAY),
    );
    this.glow.material.uniforms.uPulse.value = this.focus;
    this.label.setLayout(isNarrow);

    const { x, y } = getCornerPosition(corner, isNarrow);
    const entrance = 1 - this.opacity.value;
    const bobbing = Math.sin(time * 0.7 + order * 1.7) * 0.014 * sway;
    this.object.position.set(x, y + bobbing - entrance * 0.16, this.focus * 0.1);
    this.object.scale.setScalar(
      (1 - entrance * 0.28) * (1 + 0.07 * this.focus) * (isNarrow ? NARROW_SCALE : 1),
    );
    const turn = -corner.side * 0.26 + Math.sin(time * 0.5 + order * 2) * 0.13 * sway;
    this.body.rotation.set(
      0.04 + Math.sin(time * 0.41 + order) * 0.05 * sway,
      turn * (1 - this.focus * 0.75),
      0,
    );
    this.animate(time + order * 0.9, sway);
  }

  /** Junta as peças em um objeto de metal, na profundidade pedida. */
  protected createSolid(parts: readonly ColoredPart[], z = 0): SolidMesh {
    const mesh = createMetalMesh(parts, this.metal);
    mesh.position.z = z;
    return mesh;
  }
}
