import {
  BufferGeometry,
  Float32BufferAttribute,
  Group,
  Mesh,
  Points,
  ShaderMaterial,
  Vector3,
  type IUniform,
} from "three";
import { additiveMaterialOptions } from "@/shared/three/additive-material-options";
import { disableFrustumCulling } from "@/shared/three/disable-frustum-culling";
import type { FrameContext } from "@/shared/three/frame-context";
import { appendRibbonIndices } from "@/shared/three/ribbon-indices";
import fragmentsFragment from "./shaders/meteor-fragments.frag.glsl";
import fragmentsVertex from "./shaders/meteor-fragments.vert.glsl";
import meteorLightChunk from "./shaders/meteor-light.chunk.glsl";
import trailFragment from "./shaders/meteor-trail.frag.glsl";
import trailVertex from "./shaders/meteor-trail.vert.glsl";

const TRAIL_STEPS = 56;
const FRAGMENT_COUNT = 14;
/** O rastro continua a apagar depois que o meteoro termina de queimar. */
const FADE_OUT_PROGRESS = 3;

export interface MeteorPath {
  start: Vector3;
  end: Vector3;
  durationSeconds: number;
  /** De 0 a 1. */
  brightness: number;
}

export interface MeteorOptions {
  firstDelay: number;
  minimumInterval: number;
  intervalVariation: number;
  /** Tamanho da cabeça e dos fragmentos. */
  size: number;
}

/** Meteoro que queima na atmosfera: cabeça clara, rastro quente e fragmentos. */
export class Meteor {
  readonly object = new Group();
  private readonly uniforms;
  private secondsUntilNext: number;
  private elapsed = -1;
  private duration = 1;

  constructor(
    time: IUniform<number>,
    private readonly options: MeteorOptions,
  ) {
    this.secondsUntilNext = options.firstDelay;
    this.uniforms = {
      uTime: time,
      uStart: { value: new Vector3() },
      uEnd: { value: new Vector3() },
      uProgress: { value: 0 },
      uTrailId: { value: 0 },
      uBrightness: { value: 0.9 },
      uAspect: { value: 1.6 },
      uPixelScale: { value: 1 },
      uSeed: { value: 0 },
    };
    this.object.add(this.createTrail(), this.createFragments());
    this.object.children.forEach((child) => (child.renderOrder = 1));
    this.object.visible = false;
    disableFrustumCulling(this.object);
  }

  /** `findPath` escolhe por onde o próximo meteoro passa, ou devolve null se agora não dá. */
  update(
    { deltaSeconds, viewport, pixelScale }: FrameContext,
    findPath: () => MeteorPath | null,
  ): void {
    this.uniforms.uAspect.value = viewport.aspect;
    this.uniforms.uPixelScale.value = pixelScale * this.options.size;

    if (this.elapsed < 0) {
      this.secondsUntilNext -= deltaSeconds;
      if (this.secondsUntilNext < 0) this.launch(findPath());
    } else {
      this.elapsed += deltaSeconds;
      this.uniforms.uProgress.value = this.elapsed / this.duration;
      if (this.uniforms.uProgress.value > FADE_OUT_PROGRESS) {
        this.elapsed = -1;
        const { minimumInterval, intervalVariation } = this.options;
        this.secondsUntilNext = minimumInterval + Math.random() * intervalVariation;
      }
    }
    this.object.visible = this.elapsed >= 0;
  }

  private launch(path: MeteorPath | null): void {
    if (!path) {
      this.secondsUntilNext = 1;
      return;
    }
    this.uniforms.uStart.value.copy(path.start);
    this.uniforms.uEnd.value.copy(path.end);
    this.uniforms.uSeed.value = Math.random();
    this.uniforms.uBrightness.value = path.brightness;
    this.duration = path.durationSeconds;
    this.elapsed = 0;
  }

  private createTrail(): Mesh {
    const positions: number[] = [];
    const indices: number[] = [];
    for (let step = 0; step <= TRAIL_STEPS; step++) {
      positions.push(step / TRAIL_STEPS, -1, 0, step / TRAIL_STEPS, 1, 0);
    }
    appendRibbonIndices(indices, 0, TRAIL_STEPS);
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
    geometry.setIndex(indices);

    return new Mesh(
      geometry,
      new ShaderMaterial({
        ...additiveMaterialOptions,
        uniforms: this.uniforms,
        vertexShader: trailVertex,
        fragmentShader: meteorLightChunk + trailFragment,
      }),
    );
  }

  /** O primeiro ponto é a cabeça do meteoro; os demais são pedaços que se soltam. */
  private createFragments(): Points {
    const positions = [0, 0, 0];
    for (let i = 0; i < FRAGMENT_COUNT; i++) {
      positions.push(0.04 + Math.random() * 0.24, Math.random() * 2 - 1, Math.random());
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));

    return new Points(
      geometry,
      new ShaderMaterial({
        ...additiveMaterialOptions,
        uniforms: this.uniforms,
        vertexShader: meteorLightChunk + fragmentsVertex,
        fragmentShader: fragmentsFragment,
      }),
    );
  }
}
