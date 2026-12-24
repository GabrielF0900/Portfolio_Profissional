import { Group, type ShaderMaterial } from "three";
import { clamp } from "@/shared/math/interpolation";
import type { Rgb } from "@/shared/three/merge-colored-geometries";
import { createMetalMesh, type SolidMesh } from "@/shared/three/station/metal";
import { box } from "@/shared/three/station/solid-shapes";

const MESSAGE_SIZE = 0.044;
const TRACK_LENGTH = 0.29;
const TRACK_HEIGHT = 0.095;
const SPEED = 0.09;
const messageColors: readonly Rgb[] = [
  [0.7, 1.2, 1.9],
  [1.7, 0.8, 1.1],
  [0.7, 1.2, 1.9],
  [1.7, 0.8, 1.1],
];

/** Mensagens que andam devagar dentro da fila, uma atrás da outra. */
export class QueuedMessages {
  readonly object = new Group();
  private readonly messages: readonly SolidMesh[];

  constructor(material: ShaderMaterial) {
    this.messages = messageColors.map((color) =>
      createMetalMesh([box([MESSAGE_SIZE, MESSAGE_SIZE, MESSAGE_SIZE], [0, 0, 0], color)], material),
    );
    this.object.add(...this.messages);
  }

  update(time: number): void {
    this.messages.forEach((message, index) => {
      const progress = (index / this.messages.length + time * SPEED) % 1;
      message.position.set((progress - 0.5) * TRACK_LENGTH, TRACK_HEIGHT, 0);
      /* some e reaparece nas pontas do trilho */
      message.scale.setScalar(clamp(Math.min(progress, 1 - progress) * 9));
    });
  }
}
