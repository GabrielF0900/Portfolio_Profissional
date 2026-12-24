import {
  Mesh,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector3,
  type Camera,
  type CubeTexture,
  type WebGLRenderer,
} from "three";
import { clamp, smootherStep, smoothStep } from "@/shared/math/interpolation";
import type { FrameContext } from "@/shared/three/frame-context";
import { bakeDiskPattern } from "./bake-disk-pattern";
import { BlackHoleCamera, type CameraControls } from "./BlackHoleCamera";
import { FallingRocks } from "./FallingRocks";
import { InfallingStar } from "./InfallingStar";
import { createLightPathUniforms, lightPathDefines } from "./light-path-textures";
import { CAPTURE_SECONDS, type SharedUniforms } from "./shared-uniforms";
import blackHoleFragment from "./shaders/black-hole.frag.glsl";
import blackHoleVertex from "./shaders/black-hole.vert.glsl";
import lightPathsChunk from "./shaders/light-paths.chunk.glsl";

const ARRIVAL_SECONDS = 7;
const DEPARTURE_SECONDS = 3.2;
const REDUCED_MOTION_SECONDS = 0.8;
/** A cena só cobre o céu depois que a Terra já ficou pequena. */
const FADE = { start: 0.22, end: 0.42 };

export interface BlackHoleView extends CameraControls {
  /** A pessoa está no buraco negro ou a caminho dele. */
  isVisiting: boolean;
}

/** Buraco negro com disco de acreção, que engole uma estrela e rochas. */
export class BlackHoleScene {
  readonly scene = new Scene();
  private readonly view = new BlackHoleCamera();
  private readonly shared: SharedUniforms = {
    ...createLightPathUniforms(),
    uEye: { value: new Vector3(0, 0, 100) },
    uCaptureSeconds: { value: CAPTURE_SECONDS },
    uPresence: { value: 0 },
  };
  private readonly star: InfallingStar;
  private readonly rocks: FallingRocks;
  private readonly uniforms;
  private readonly diskPattern;
  private progress = 0;
  private isStarLaunched = false;

  constructor(renderer: WebGLRenderer, nebulae: CubeTexture, isCompact: boolean) {
    this.diskPattern = bakeDiskPattern(renderer, isCompact);
    this.uniforms = {
      ...this.shared,
      uNebulae: { value: nebulae },
      uDiskPattern: { value: this.diskPattern.texture },
      uView: { value: this.view.basis },
      uTangent: { value: this.view.tangent },
      uOffset: { value: this.view.offset },
      uTime: { value: 0 },
      uFlare: { value: 0 },
      uOpacity: { value: 0 },
    };
    const background = new Mesh(
      new PlaneGeometry(2, 2),
      new ShaderMaterial({
        transparent: true,
        depthTest: false,
        depthWrite: false,
        defines: lightPathDefines,
        uniforms: this.uniforms,
        vertexShader: blackHoleVertex,
        fragmentShader: lightPathsChunk + blackHoleFragment,
      }),
    );
    background.frustumCulled = false;
    this.star = new InfallingStar(this.shared, isCompact);
    this.rocks = new FallingRocks(this.shared, this.diskPattern.texture);
    this.scene.add(background, this.rocks.object, this.star.object);
  }

  get camera(): Camera {
    return this.view.camera;
  }

  /** Quanto a câmera já se afastou da Terra, de 0 a 1. */
  get departure(): number {
    return smoothStep(this.progress / FADE.end);
  }

  get isVisible(): boolean {
    return this.uniforms.uOpacity.value > 0;
  }

  /** Cobre a tela inteira, e o planeta não precisa ser desenhado. */
  get isCovering(): boolean {
    return this.uniforms.uOpacity.value >= 1;
  }

  /** Parte de cima da sombra na tela, ou null antes da chegada. */
  get shadowAnchor(): Readonly<{ x: number; y: number }> | null {
    return this.progress > 0.96 ? this.view.shadowTop : null;
  }

  launchStar(): void {
    this.isStarLaunched = true;
    this.star.launch(this.viewLongitude);
  }

  update(frame: FrameContext, view: BlackHoleView): void {
    const { deltaSeconds, prefersReducedMotion, viewport, pixelScale } = frame;
    const seconds = prefersReducedMotion
      ? REDUCED_MOTION_SECONDS
      : view.isVisiting
        ? ARRIVAL_SECONDS
        : DEPARTURE_SECONDS;
    this.progress = clamp(this.progress + ((view.isVisiting ? 1 : -1) * deltaSeconds) / seconds);
    const { uniforms } = this;
    uniforms.uOpacity.value = smoothStep((this.progress - FADE.start) / (FADE.end - FADE.start));
    this.shared.uPresence.value = smoothStep((this.progress - 0.6) / 0.3);
    if (this.progress === 0) {
      this.isStarLaunched = false;
      return;
    }

    const arrival = smootherStep((this.progress - FADE.start) / (1 - FADE.start));
    this.view.update(deltaSeconds, arrival, viewport, view);
    this.shared.uEye.value.copy(this.view.camera.position);
    if (!this.isStarLaunched && arrival > 0.85) this.launchStar();
    const flow = prefersReducedMotion ? deltaSeconds * 0.35 : deltaSeconds;
    uniforms.uTime.value += flow;
    this.star.object.visible = this.isStarLaunched;
    this.star.update(flow, this.viewLongitude, pixelScale * 900);
    this.rocks.update(flow, this.viewLongitude);
    uniforms.uFlare.value = this.star.flare;
  }

  dispose(): void {
    this.diskPattern.dispose();
  }

  private get viewLongitude(): number {
    const { x, z } = this.view.camera.position;
    return Math.atan2(x, z);
  }
}
