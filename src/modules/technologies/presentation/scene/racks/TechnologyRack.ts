import { DoubleSide, Group } from "three";
import { clamp, lerp, smootherStep, smoothStep } from "@/shared/math/interpolation";
import type { FrameContext } from "@/shared/three/frame-context";
import { createLightPlane } from "@/shared/three/station/light-plane";
import { createMetalMesh } from "@/shared/three/station/metal";
import type { DetailTarget } from "@/shared/three/station/OrbitalStation";
import type { StationContext } from "@/shared/three/station/station-context";
import { describeProjectCount } from "../../../application/describe-project-count";
import type { TechnologyArea } from "../../../domain/technology";
import { getTechnologyDetailId } from "../../../technology-details";
import { countProjectsOf } from "../../../technology-queries";
import { getRackDisplay, RACK, rackPositions, SERVER_ROW_X } from "../datacenter-layout";
import { createIndoorMetal } from "../indoor-metal";
import { LightCable } from "../LightCable";
import { toneMapChunk } from "../shaders/corridor-chunks";
import { areaColorsData } from "../symbols/technology-symbols-data";
import { createCabinetParts } from "./cabinet-parts";
import { arrangeDrawers } from "./drawer-layout";
import { RackDrawer } from "./RackDrawer";
import { RackSign } from "./RackSign";
import rackCableFragment from "./shaders/rack-cable.frag.glsl";
import rackGlowShape from "./shaders/rack-glow.chunk.glsl";

export interface TechnologyRackView extends FrameContext {
  time: number;
  /** A câmera está parando diante deste rack. */
  isActive: boolean;
  /** Outra parada foi escolhida e o rack ainda não começou a sair. */
  isWaiting: boolean;
  isOverview: boolean;
  focusedDetail: string | null;
}

/** Frente do rack rente à fileira, enquanto ele espera na fila. */
const PARKED_X = SERVER_ROW_X - 0.42;
const CABLE_OFFSETS = [-0.5, -0.2, 0.1, 0.4] as const;
const CEILING = 3;
const REVEAL_SPEED = 0.55;
const HIDE_SPEED = 0.42;
const REDUCED_MOTION_SPEED = 5;
/** Racks fora desta faixa em volta da câmera não são desenhados. */
const VIEW_RANGE = { behind: 3.5, ahead: 26 };

/** Rack de uma área: sai da fila, vira para a pessoa e abre uma gaveta por tecnologia. */
export class TechnologyRack {
  readonly object = new Group();
  private readonly cabinet = new Group();
  private readonly drawers: readonly RackDrawer[];
  private readonly cables: readonly LightCable[];
  private readonly sign: RackSign;
  private readonly glow = { value: 0 };
  private readonly parkedZ: number;
  private presentation = 0;
  private displaySeconds = 0;
  private isNarrow: boolean | null = null;

  constructor(
    context: StationContext,
    area: TechnologyArea,
    private readonly index: number,
  ) {
    const color = areaColorsData[area.id];
    const metal = createIndoorMetal(context);
    this.parkedZ = rackPositions[index];
    this.drawers = arrangeDrawers(area.technologies).map((placement, order) => {
      const { id, name, role } = placement.technology;
      const projectCount = describeProjectCount(countProjectsOf(id));
      return new RackDrawer(context, {
        placement,
        label: { name, role, projectCount },
        detailId: projectCount ? getTechnologyDetailId(id) : null,
        color,
        order,
        seed: order + index * 9,
        symbolMaterial: metal,
      });
    });
    this.cables = CABLE_OFFSETS.map(
      (_, order) =>
        new LightCable({
          time: context.uniforms.uTime,
          color,
          phase: order * 0.23 + index * 0.4,
          radius: 0.016,
          segments: context.isCompact ? 22 : 36,
          fragmentShader: toneMapChunk + rackCableFragment,
          material: { side: DoubleSide },
        }),
    );
    this.sign = new RackSign(context, area.name, this.parkedZ);

    const glow = createLightPlane(context, {
      shape: rackGlowShape,
      color,
      size: [5.6, 4.8],
      opacity: this.glow,
      renderOrder: 1,
    });
    glow.position.set(0, RACK.base + RACK.height / 2, -0.9);
    this.cabinet.add(
      createMetalMesh(createCabinetParts(color), metal),
      glow,
      ...this.drawers.map(({ object }) => object),
    );
    this.object.add(this.cabinet, this.sign.object, ...this.cables.map(({ object }) => object));
  }

  /** Lista vazia enquanto as gavetas não terminaram de abrir. */
  get detailTargets(): readonly DetailTarget[] {
    if (this.presentation < 0.9) return [];
    return this.drawers.flatMap(({ detailTarget }) => detailTarget ?? []);
  }

  reset(): void {
    this.presentation = 0;
  }

  update(view: TechnologyRackView): void {
    const { deltaSeconds, camera } = view;
    this.advancePresentation(view);
    this.sign.update(deltaSeconds, camera.position.z, view.isOverview);

    const distance = camera.position.z - this.parkedZ;
    const isInView = distance > -VIEW_RANGE.behind && distance < VIEW_RANGE.ahead;
    this.cabinet.visible = isInView;
    this.cables.forEach(({ object }) => (object.visible = isInView));
    if (!isInView) return;

    if (this.isNarrow !== view.viewport.isNarrow) {
      this.isNarrow = view.viewport.isNarrow;
      this.drawers.forEach((drawer) => drawer.setLayout(view.viewport.isNarrow));
    }
    this.placeCabinet(view);
    this.hangCables();
    this.displaySeconds =
      view.isActive || this.presentation > 0.9 ? this.displaySeconds + deltaSeconds : 0;
    const [focused] = this.detailTargets.filter(({ id }) => id === view.focusedDetail);
    this.drawers.forEach((drawer) =>
      drawer.update({
        ...view,
        presentation: this.presentation,
        displaySeconds: this.displaySeconds,
        isFocused: Boolean(focused) && drawer.detailTarget?.id === focused.id,
      }),
    );
  }

  private advancePresentation(view: TechnologyRackView): void {
    const { deltaSeconds, isActive, isWaiting, prefersReducedMotion } = view;
    if (isWaiting) return;
    const speed = isActive
      ? prefersReducedMotion
        ? REDUCED_MOTION_SPEED
        : REVEAL_SPEED
      : -HIDE_SPEED;
    this.presentation = clamp(this.presentation + deltaSeconds * speed);
  }

  /** Sai em linha reta e só depois vira. */
  private placeCabinet({ time, viewport, prefersReducedMotion }: TechnologyRackView): void {
    const display = getRackDisplay(this.index, viewport.isNarrow);
    const progress = smootherStep(this.presentation * 1.25);
    const exit = smoothStep(progress * 1.7);
    const turn = smootherStep((progress - 0.22) / 0.78);
    const sway = prefersReducedMotion ? 0 : Math.sin(time * 0.4) * 0.028;
    this.cabinet.position.set(
      lerp(PARKED_X, display.x, exit),
      Math.sin(progress * Math.PI) * 0.02,
      lerp(this.parkedZ, display.z, turn),
    );
    this.cabinet.rotation.y = lerp(-Math.PI / 2, display.rotation + sway, turn);
    this.cabinet.updateMatrixWorld();
    this.glow.value = progress;
  }

  private hangCables(): void {
    this.cables.forEach((cable, order) => {
      const offset = CABLE_OFFSETS[order];
      cable.start.set(2.25, CEILING, this.parkedZ + offset);
      cable.end
        .set(offset * 1.6, RACK.base + RACK.height + 0.1, -0.42)
        .applyMatrix4(this.cabinet.matrixWorld);
      cable.startHandle.copy(cable.start).setY(CEILING - 0.35).setX(2.15);
      cable.endHandle.copy(cable.end).setY(cable.end.y + 0.55);
    });
  }
}
