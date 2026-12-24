import {
  BufferAttribute,
  BufferGeometry,
  Points,
  ShaderMaterial,
  Vector3,
  type IUniform,
} from "three";
import type { Rgb } from "@/shared/three/merge-colored-geometries";
import lightDotFragment from "../shaders/light-dot.frag.glsl";
import { symbolGlowOptions } from "../symbol-material-options";
import kanbanSparksVertex from "./shaders/kanban-sparks.vert.glsl";

const FADE_SPEED = 0.9;
const GRAVITY = 0.1;

/** Rastro dos cartões e a pequena festa quando um deles fica pronto. */
export class KanbanSparks {
  readonly object: Points<BufferGeometry, ShaderMaterial>;
  private readonly positions: BufferAttribute;
  private readonly colors: BufferAttribute;
  private readonly velocities: Vector3[];
  private readonly lives: Float32Array;
  private nextSpark = 0;

  constructor(uniforms: Record<string, IUniform>, private readonly count: number) {
    this.positions = new BufferAttribute(new Float32Array(count * 3), 3);
    this.colors = new BufferAttribute(new Float32Array(count * 4), 4);
    this.velocities = Array.from({ length: count }, () => new Vector3());
    this.lives = new Float32Array(count);
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", this.positions);
    geometry.setAttribute("aColor", this.colors);
    this.object = new Points(
      geometry,
      new ShaderMaterial({
        ...symbolGlowOptions,
        uniforms,
        vertexShader: kanbanSparksVertex,
        fragmentShader: lightDotFragment,
      }),
    );
    this.object.renderOrder = 6;
  }

  emit(origin: Vector3, count: number, strength: number, color: Rgb): void {
    const spreadX = strength > 0 ? 0.6 : 0.48;
    for (let i = 0; i < count; i++) {
      const spark = this.nextSpark++ % this.count;
      const angle = Math.random() * 2 * Math.PI;
      const speed = strength * (0.2 + Math.random());
      this.positions.setXYZ(
        spark,
        origin.x + (Math.random() - 0.5) * spreadX,
        origin.y + (Math.random() - 0.5) * 0.3,
        origin.z,
      );
      this.velocities[spark].set(
        Math.cos(angle) * speed,
        Math.sin(angle) * speed + strength * 0.2,
        (Math.random() - 0.3) * strength,
      );
      this.lives[spark] = 1;
      this.colors.setXYZW(spark, ...color, 1);
    }
  }

  update(deltaSeconds: number): void {
    for (let spark = 0; spark < this.count; spark++) {
      if (this.lives[spark] <= 0) continue;
      const life = Math.max(0, this.lives[spark] - deltaSeconds * FADE_SPEED);
      const velocity = this.velocities[spark];
      this.lives[spark] = life;
      this.positions.setXYZ(
        spark,
        this.positions.getX(spark) + velocity.x * deltaSeconds,
        this.positions.getY(spark) + velocity.y * deltaSeconds,
        this.positions.getZ(spark) + velocity.z * deltaSeconds,
      );
      velocity.y -= deltaSeconds * GRAVITY;
      this.colors.setW(spark, life * life);
    }
    this.positions.needsUpdate = true;
    this.colors.needsUpdate = true;
  }
}
