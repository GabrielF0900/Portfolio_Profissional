import { CircleGeometry, Group, Mesh, ShaderMaterial, type Texture } from "three";
import { clamp, lerp, smootherStep } from "@/shared/math/interpolation";
import { additiveMaterialOptions } from "@/shared/three/additive-material-options";
import { createImagePanel, type ImagePanel } from "@/shared/three/station/image-panel";
import { createLightPlane, type LightPlane } from "@/shared/three/station/light-plane";
import { createSolidMesh, type SolidMesh } from "@/shared/three/station/metal";
import type { StationContext } from "@/shared/three/station/station-context";
import planeVertex from "@/shared/three/station/shaders/plane.vert.glsl";
import type { Skill } from "../../../domain/skill";
import { CORE_POSITION } from "../datacenter-layout";
import { createIndoorMetal } from "../indoor-metal";
import { LightCable } from "../LightCable";
import { createLineIconGeometry } from "../symbols/line-icon-geometry";
import { NAME_TEXTURE, paintSkillName } from "./paint-skill-name";
import badgePlateFragment from "./shaders/badge-plate.frag.glsl";
import badgeRingShape from "./shaders/badge-ring.chunk.glsl";
import skillCableFragment from "./shaders/skill-cable.frag.glsl";
import { skillBadgesData } from "./skill-badges-data";

const TOTAL_BADGES = 8;
const FIRST_ANGLE = 112.5;
const NAME_WIDTH = 1.16;
/** Raio da elipse em que as habilidades se distribuem. */
const ELLIPSE = { wide: { x: 2.06, y: 1.44 }, narrow: { x: 1.2, y: 1.4 } };
/** Na tela larga, elas ficam entre o cabeçalho e a legenda. */
const WIDE_HEIGHT = { lowest: -1.24, highest: 1.08 };
const DISTANCE_IN_FRONT = 0.55;
/** Segundos para o pulso visitar todas as habilidades. */
const PULSE_CYCLE = 1 / 0.32;

export interface SkillBadgeView {
  time: number;
  deltaSeconds: number;
  /** Quanto a parada das habilidades já se abriu, de 0 a 1. */
  presentation: number;
  isNarrow: boolean;
  prefersReducedMotion: boolean;
}

/** Uma habilidade: ícone em um anel de luz, ligado ao núcleo por um feixe. */
export class SkillBadge {
  readonly object = new Group();
  private readonly badge = new Group();
  private readonly opacity = { value: 0 };
  private readonly icon: SolidMesh;
  private readonly ring: LightPlane;
  private readonly namePanel: ImagePanel;
  private readonly cable: LightCable;
  private readonly names = new Map<boolean, Texture>();
  private readonly direction: { x: number; y: number };
  private pulse = 0;

  constructor(
    private readonly context: StationContext,
    private readonly skill: Skill,
    private readonly index: number,
  ) {
    const { opacity } = this;
    const { icon, color } = skillBadgesData[skill.id];
    const angle = ((FIRST_ANGLE - (index * 360) / TOTAL_BADGES) * Math.PI) / 180;
    this.direction = { x: Math.cos(angle), y: Math.sin(angle) };
    this.icon = createSolidMesh(
      createLineIconGeometry(icon, {
        color: [color[0] * 1.6 + 0.3, color[1] * 1.6 + 0.3, color[2] * 1.6 + 0.3],
        size: 0.31,
        thickness: 0.0135,
        isCompact: context.isCompact,
      }),
      createIndoorMetal(context, opacity),
    );
    this.ring = createLightPlane(context, {
      shape: badgeRingShape,
      color,
      size: [0.96, 0.96],
      opacity,
      renderOrder: 3.2,
    });
    this.ring.position.z = -0.02;
    const plate = new Mesh(
      new CircleGeometry(0.288, 48),
      new ShaderMaterial({
        uniforms: { uOpacity: opacity },
        transparent: true,
        depthWrite: false,
        vertexShader: planeVertex,
        fragmentShader: badgePlateFragment,
      }),
    );
    plate.position.z = -0.03;
    plate.renderOrder = 3;
    this.namePanel = createImagePanel(
      null,
      [NAME_WIDTH, (NAME_WIDTH * NAME_TEXTURE.height) / NAME_TEXTURE.width],
      opacity,
      8,
    );
    this.namePanel.material.depthTest = false;
    this.namePanel.position.set(0, -0.54, 0.03);
    this.cable = new LightCable({
      time: context.uniforms.uTime,
      color,
      phase: index * 0.31,
      radius: 0.012,
      segments: context.isCompact ? 22 : 36,
      fragmentShader: skillCableFragment,
      uniforms: { uOpacity: opacity, uPulse: this.ring.material.uniforms.uPulse },
      material: additiveMaterialOptions,
    });
    this.cable.object.renderOrder = 2.5;
    this.badge.add(plate, this.ring, this.icon, this.namePanel);
    this.object.add(this.badge, this.cable.object);
  }

  update(view: SkillBadgeView): void {
    const { time, deltaSeconds, presentation, isNarrow, prefersReducedMotion } = view;
    const opening = smootherStep(clamp(presentation * 2 - this.index * 0.11));
    this.opacity.value = opening;
    this.object.visible = opening > 0.004;
    if (!this.object.visible) return;

    this.setName(isNarrow);
    const isPulsing = !prefersReducedMotion && opening >= 1 && this.isTurnAt(time);
    this.pulse +=
      (Number(isPulsing) - this.pulse) * (1 - Math.exp(-deltaSeconds * (isPulsing ? 5 : 1.6)));
    this.ring.material.uniforms.uPulse.value = this.pulse;

    const sway = prefersReducedMotion ? 0 : 1;
    this.placeBadge(opening, Math.sin(time * 0.6 + this.index * 1.3) * 0.025 * sway, isNarrow);
    this.icon.rotation.y = Math.sin(time * 0.6 + this.index) * 0.38 * sway;
    this.badge.scale.setScalar((isNarrow ? 0.88 : 1) * (1 + this.pulse * 0.08));
  }

  private isTurnAt(time: number): boolean {
    const turn = Math.floor(((time % PULSE_CYCLE) / PULSE_CYCLE) * TOTAL_BADGES);
    return turn === this.index;
  }

  private setName(isNarrow: boolean): void {
    const texture =
      this.names.get(isNarrow) ??
      paintSkillName(this.skill.name, this.context.fontFamily, isNarrow);
    this.names.set(isNarrow, texture);
    this.namePanel.material.uniforms.uMap.value = texture;
  }

  private placeBadge(opening: number, float: number, isNarrow: boolean): void {
    const { cable, direction } = this;
    const radius = ELLIPSE[isNarrow ? "narrow" : "wide"];
    const distance = lerp(0.3, 1, opening);
    const x = direction.x * radius.x;
    const height = direction.y * radius.y;
    const y = isNarrow ? height : clamp(height, WIDE_HEIGHT.lowest, WIDE_HEIGHT.highest);
    this.badge.position
      .set(x * distance, y * distance + 0.1 + float, DISTANCE_IN_FRONT)
      .add(CORE_POSITION);

    cable.start.copy(CORE_POSITION);
    cable.startHandle.set(x * 0.25, y * 0.6, 0.25).add(CORE_POSITION);
    cable.end.copy(this.badge.position);
    cable.end.x -= direction.x * 0.29;
    cable.end.y -= direction.y * 0.29;
    cable.end.z -= 0.04;
    cable.endHandle.copy(cable.end);
    cable.endHandle.x -= x * 0.35;
    cable.endHandle.y -= y * 0.08;
  }
}
