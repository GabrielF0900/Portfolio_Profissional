import {
  BufferGeometry,
  Float32BufferAttribute,
  Group,
  Mesh,
  Points,
  ShaderMaterial,
  Vector3,
} from "three";
import { additiveMaterialOptions } from "@/shared/three/additive-material-options";
import { disableFrustumCulling } from "@/shared/three/disable-frustum-culling";
import type { FrameContext } from "@/shared/three/frame-context";
import { appendRibbonIndices } from "@/shared/three/ribbon-indices";
import type { SpaceUniforms } from "../space-uniforms";
import fragmentsFragment from "./shaders/meteor-fragments.frag.glsl";
import fragmentsVertex from "./shaders/meteor-fragments.vert.glsl";
import meteorLightChunk from "./shaders/meteor-light.chunk.glsl";
import trailFragment from "./shaders/meteor-trail.frag.glsl";
import trailVertex from "./shaders/meteor-trail.vert.glsl";

const TRAIL_STEPS = 56;
const FRAGMENT_COUNT = 14;
const PATH_ATTEMPTS = 24;
/** O rastro continua a apagar depois que o meteoro termina de queimar. */
const FADE_OUT_PROGRESS = 3;

interface MeteorPath {
  start: Vector3;
  end: Vector3;
}

function randomVector(): Vector3 {
  return new Vector3(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1);
}

/** Caminho raspando a atmosfera, no pedaço escuro do planeta que está à vista. */
function findPathOverNightSide(
  cameraPosition: Vector3,
  sunDirection: Vector3,
): MeteorPath | null {
  const towardsCamera = cameraPosition.clone().normalize();
  const horizonAngle = Math.acos(1 / cameraPosition.length());

  for (let attempt = 0; attempt < PATH_ATTEMPTS; attempt++) {
    const start = towardsCamera
      .clone()
      .applyAxisAngle(
        randomVector().cross(towardsCamera).normalize(),
        horizonAngle * (0.35 + Math.random() * 0.6),
      );
    if (start.dot(sunDirection) > 0.02) continue;
    const end = start
      .clone()
      .applyAxisAngle(randomVector().cross(start).normalize(), 0.16 + Math.random() * 0.16);
    return { start: start.multiplyScalar(1.045), end: end.multiplyScalar(1.006) };
  }
  return null;
}

/** Meteoro que queima na atmosfera: cabeça clara, rastro quente e fragmentos. */
export class AtmosphericMeteor {
  readonly object = new Group();
  private readonly uniforms;
  private readonly space: SpaceUniforms;
  private secondsUntilNext = 2.2;
  private elapsed = -1;
  private duration = 1;

  constructor(space: SpaceUniforms) {
    this.space = space;
    this.uniforms = {
      uTime: space.uTime,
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

  update({ deltaSeconds, viewport, pixelScale }: FrameContext, canAppear: boolean): void {
    this.uniforms.uAspect.value = viewport.aspect;
    this.uniforms.uPixelScale.value = pixelScale * 0.62;

    if (this.elapsed < 0) {
      this.secondsUntilNext -= deltaSeconds;
      if (this.secondsUntilNext < 0) this.launch(canAppear);
    } else {
      this.elapsed += deltaSeconds;
      this.uniforms.uProgress.value = this.elapsed / this.duration;
      if (this.uniforms.uProgress.value > FADE_OUT_PROGRESS) {
        this.elapsed = -1;
        this.secondsUntilNext = 5 + Math.random() * 6;
      }
    }
    this.object.visible = this.elapsed >= 0;
  }

  private launch(canAppear: boolean): void {
    const path = canAppear
      ? findPathOverNightSide(this.space.uCameraPosition.value, this.space.uSunDirection.value)
      : null;
    if (!path) {
      this.secondsUntilNext = 1;
      return;
    }
    this.uniforms.uStart.value.copy(path.start);
    this.uniforms.uEnd.value.copy(path.end);
    this.uniforms.uSeed.value = Math.random();
    this.duration = 1.2 + Math.random() * 0.7;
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
