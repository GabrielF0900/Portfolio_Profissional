import type { IUniform, Matrix4, Vector3 } from "three";
import type { Rgb } from "@/shared/three/merge-colored-geometries";
import { createLightPlane, type LightPlane } from "@/shared/three/station/light-plane";
import type { StationContext } from "@/shared/three/station/station-context";
import projectNode from "./shaders/project-node.chunk.glsl";

export interface NodeLightFrame {
  deltaSeconds: number;
  time: number;
  isHighlighted: boolean;
  /** Da rede, que gira, para a estação. */
  networkMatrix: Matrix4;
  /** Destaque da miniatura no centro, de 0 a 1. */
  stageEmphasis: number;
}

const FOCUS_SPEED = 6;
/** Área ocupada pela miniatura e altura da legenda dela. */
const STAGE = { radius: 0.52, centerY: 0.08, captionY: -0.42 };

/** Ponto de luz de um projeto na rede. Diminui para não passar na frente da miniatura. */
export class ProjectNodeLight {
  readonly object: LightPlane;
  private focus = 0;

  constructor(
    context: StationContext,
    opacity: IUniform<number>,
    private readonly restingPosition: Vector3,
    private readonly index: number,
    color: Rgb,
  ) {
    this.object = createLightPlane(context, {
      shape: projectNode,
      color,
      size: [0.21, 0.21],
      opacity,
      renderOrder: 6,
    });
  }

  update(frame: NodeLightFrame): void {
    const { deltaSeconds, time, isHighlighted, networkMatrix } = frame;
    const { object } = this;
    this.focus += (Number(isHighlighted) - this.focus) * (1 - Math.exp(-deltaSeconds * FOCUS_SPEED));
    object.position.copy(this.restingPosition).applyMatrix4(networkMatrix);
    object.material.uniforms.uPulse.value = this.focus;

    const closeness = object.position.z / this.restingPosition.length();
    const twinkle = 0.92 + 0.08 * Math.sin(time * 1.3 + this.index * 2);
    const size = 0.72 + 0.38 * closeness + this.focus * 0.3;
    object.scale.setScalar(size * twinkle * this.getStageClearance(frame.stageEmphasis));
  }

  private getStageClearance(emphasis: number): number {
    const { x, y, z } = this.object.position;
    const isOverMiniature = z > 0 && Math.hypot(x, y - STAGE.centerY) < STAGE.radius;
    return (
      (1 - 0.25 * emphasis * (1 - this.focus)) *
      (isOverMiniature ? 1 - 0.6 * emphasis : 1) *
      (y < STAGE.captionY ? 1 - 0.35 * emphasis : 1)
    );
  }
}
