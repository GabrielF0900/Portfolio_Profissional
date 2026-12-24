import {
  AdditiveBlending,
  Group,
  MathUtils,
  Mesh,
  PlaneGeometry,
  Points,
  ShaderMaterial,
  type IUniform,
  type Texture,
} from "three";
import { smootherStep } from "@/shared/math/interpolation";
import type { FrameContext } from "@/shared/three/frame-context";
import { advanceFormation } from "../formation";
import { PORTRAIT_HEADING, PORTRAIT_POSITION } from "../salvador-layout";
import type { SalvadorUniforms } from "../salvador-uniforms";
import { samplePortrait } from "./sample-portrait";
import portraitGlowFragment from "./shaders/portrait-glow.frag.glsl";
import portraitGlowVertex from "./shaders/portrait-glow.vert.glsl";
import portraitParticlesFragment from "./shaders/portrait-particles.frag.glsl";
import portraitParticlesVertex from "./shaders/portrait-particles.vert.glsl";
import portraitPhotoFragment from "./shaders/portrait-photo.frag.glsl";
import portraitPhotoVertex from "./shaders/portrait-photo.vert.glsl";

const HEIGHT = 5.7;

export interface PortraitPhoto {
  image: HTMLImageElement;
  texture: Texture;
}

/** Retrato: partículas sobem do mar e dão lugar à foto original. */
export class Portrait {
  readonly object = new Group();
  private readonly uniforms;

  constructor(
    private readonly salvador: SalvadorUniforms,
    pixelScale: IUniform<number>,
    { image, texture }: PortraitPhoto,
    isCompact: boolean,
  ) {
    this.uniforms = {
      uTime: salvador.uTime,
      uPixelScale: pixelScale,
      uFormation: { value: 0 },
      uPhoto: { value: texture },
    };
    const size = { width: (HEIGHT * image.width) / image.height, height: HEIGHT };
    this.object.add(
      this.createGlow(),
      this.createPhoto(size.width),
      this.createParticles(image, size, isCompact ? 14_000 : 34_000),
    );
    this.object.position.copy(PORTRAIT_POSITION);
    this.object.rotation.y = MathUtils.degToRad(-PORTRAIT_HEADING);
  }

  reset(): void {
    this.uniforms.uFormation.value = 0;
  }

  /** `isAwaited`: a parada do retrato foi escolhida. `isForming`: a câmera já está chegando nela. */
  update(
    { deltaSeconds, prefersReducedMotion }: FrameContext,
    view: { isAwaited: boolean; isForming: boolean },
  ): void {
    const { uFormation } = this.uniforms;
    uFormation.value = advanceFormation(uFormation.value, {
      ...view,
      deltaSeconds,
      growthSpeed: prefersReducedMotion ? 3 : 0.26,
      shrinkSpeed: prefersReducedMotion ? 3 : 0.45,
    });
    this.object.visible = uFormation.value > 0.001;
    this.salvador.uPortraitGlow.value = smootherStep(uFormation.value);
  }

  private createGlow(): Mesh {
    const glow = new Mesh(
      new PlaneGeometry(13, 11),
      new ShaderMaterial({
        uniforms: this.uniforms,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        vertexShader: portraitGlowVertex,
        fragmentShader: portraitGlowFragment,
      }),
    );
    glow.position.set(0, HEIGHT * 0.52, -0.5);
    glow.renderOrder = 2;
    return glow;
  }

  private createPhoto(width: number): Mesh {
    const photo = new Mesh(
      new PlaneGeometry(width, HEIGHT),
      new ShaderMaterial({
        uniforms: this.uniforms,
        transparent: true,
        depthWrite: false,
        vertexShader: portraitPhotoVertex,
        fragmentShader: portraitPhotoFragment,
      }),
    );
    photo.position.y = HEIGHT / 2;
    photo.renderOrder = 3;
    return photo;
  }

  private createParticles(
    image: HTMLImageElement,
    size: { width: number; height: number },
    count: number,
  ): Points {
    const particles = new Points(
      samplePortrait(image, size, count),
      new ShaderMaterial({
        uniforms: this.uniforms,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        vertexShader: portraitParticlesVertex,
        fragmentShader: portraitParticlesFragment,
      }),
    );
    particles.renderOrder = 4;
    particles.frustumCulled = false;
    return particles;
  }
}
