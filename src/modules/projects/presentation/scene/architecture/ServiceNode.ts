import { Group, Vector3, type Matrix4 } from "three";
import { clamp, lerp, smoothStep } from "@/shared/math/interpolation";
import { createLightPlane, type LightPlane } from "@/shared/three/station/light-plane";
import { createMetalMaterial, createMetalMesh, type SolidMesh } from "@/shared/three/station/metal";
import type { StationContext } from "@/shared/three/station/station-context";
import type { StationLabel } from "@/shared/three/station/StationLabel";
import type { ArchitectureColor, ArchitectureNode } from "../../../domain/project-architecture";
import { architectureColors } from "./architecture-colors";
import { createPieceParts } from "./pieces/create-piece-parts";
import { QueuedMessages } from "./QueuedMessages";
import nodeBase from "./shaders/node-base.chunk.glsl";

export interface ServiceNodeFrame {
  deltaSeconds: number;
  time: number;
  /** 0 para quem pede menos movimento. */
  motion: 0 | 1;
  isNarrow: boolean;
  stationOpacity: number;
  /** Da plataforma para a estação. */
  platformMatrix: Matrix4;
}

const PIECE_SCALE = 1.18;
/** Vira o topo da peça para a câmera, que olha de cima. */
const PIECE_TILT = -0.42;
const FAILURE_SPEED = 5;
const RECOVERY_SPEED = 3.2;
const PULSE_FADE_SPEED = 1.9;

/** Um serviço da arquitetura: a peça 3D, a base iluminada e a placa com o nome. */
export class ServiceNode {
  readonly object = new Group();
  readonly opacity = { value: 0 };
  isRunning = true;
  /** A placa fica fora da plataforma para continuar de frente para a câmera. */
  label: StationLabel | null = null;
  private readonly piece: SolidMesh;
  private readonly base: LightPlane;
  private readonly messages: QueuedMessages | null;
  private readonly labelPoint = new Vector3();
  private availability = 1;
  private pulse = 0;

  constructor(
    context: StationContext,
    private readonly node: ArchitectureNode,
    private readonly index: number,
    accent: ArchitectureColor,
  ) {
    const { opacity } = this;
    const metal = createMetalMaterial(context, opacity);
    this.piece = createMetalMesh(createPieceParts(node.piece), metal);
    this.piece.rotation.x = PIECE_TILT;
    this.messages = node.piece === "queue" ? new QueuedMessages(metal) : null;
    if (this.messages) this.piece.add(this.messages.object);

    this.base = createLightPlane(context, {
      shape: nodeBase,
      color: node.piece === "database" ? [0.4, 0.7, 1] : architectureColors[accent],
      size: [0.52, 0.52],
      opacity,
      renderOrder: 3.3,
    });
    this.base.rotation.x = -Math.PI / 2;
    this.base.position.y = 0.004;
    this.object.add(this.piece, this.base);
    const [x, z] = node.position;
    this.object.position.set(x, 0.004, z);
  }

  /** Acende a base quando um pedido passa por aqui. */
  light(strength: number): void {
    this.pulse = Math.max(this.pulse, strength);
  }

  update(frame: ServiceNodeFrame): void {
    const { deltaSeconds, stationOpacity } = frame;
    const speed = this.isRunning ? RECOVERY_SPEED : FAILURE_SPEED;
    this.availability +=
      (Number(this.isRunning) - this.availability) * (1 - Math.exp(-deltaSeconds * speed));
    const appearance = clamp(stationOpacity * 2.1 - this.index * 0.1 - 0.15);
    this.opacity.value = appearance * smoothStep(this.availability * 1.2);
    this.pulse *= Math.exp(-deltaSeconds * PULSE_FADE_SPEED);
    this.base.material.uniforms.uPulse.value = this.pulse;

    this.poseEntry(smoothStep(appearance), frame);
    this.messages?.update(frame.time * frame.motion);
    this.placeLabel(frame);
  }

  private poseEntry(entry: number, { time, motion, isNarrow }: ServiceNodeFrame): void {
    const { piece, availability, index } = this;
    const layoutScale = PIECE_SCALE * (isNarrow ? 1.15 : 1);
    piece.scale.setScalar(
      layoutScale * entry * lerp(0.35, 1, availability) * (1 + this.pulse * 0.09),
    );
    piece.position.y = (1 - entry) * 0.25 + Math.sin(time * 1.1 + index * 1.7) * 0.005 * motion;
    /* a peça treme enquanto cai e volta */
    piece.rotation.y =
      availability < 0.9
        ? Math.sin(time * 22) * 0.12 * (1 - availability)
        : Math.sin(time * 0.6 + index) * 0.13 * motion;
  }

  private placeLabel({ platformMatrix, isNarrow }: ServiceNodeFrame): void {
    if (!this.label) return;
    const { object } = this.label;
    const [x, z] = this.node.position;
    const { labelPoint } = this;
    labelPoint.set(x, 0, z + 0.155).applyMatrix4(platformMatrix);
    object.position.set(labelPoint.x, labelPoint.y - (isNarrow ? 0.045 : 0.055), labelPoint.z + 0.05);
    object.scale.setScalar(isNarrow ? 0.9 : 1);
    object.renderOrder = 8 + z;
  }
}
