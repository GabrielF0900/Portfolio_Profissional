import {
  DoubleSide,
  Group,
  Mesh,
  PlaneGeometry,
  Points,
  ShaderMaterial,
  type IUniform,
  type Texture,
} from "three";
import { clamp, smootherStep } from "@/shared/math/interpolation";
import { additiveMaterialOptions } from "@/shared/three/additive-material-options";
import { createGeometry } from "@/shared/three/create-geometry";
import type { FrameContext } from "@/shared/three/frame-context";
import planeVertex from "@/shared/three/station/shaders/plane.vert.glsl";
import { DAWN_HEADING, placeAround, VIEWPOINT } from "../salvador-layout";
import type { SalvadorUniforms } from "../salvador-uniforms";
import resumeGlowFragment from "./shaders/resume-glow.frag.glsl";
import resumePageFragment from "./shaders/resume-page.frag.glsl";
import resumePageVertex from "./shaders/resume-page.vert.glsl";
import resumeSparksFragment from "./shaders/resume-sparks.frag.glsl";
import resumeSparksVertex from "./shaders/resume-sparks.vert.glsl";

const DISTANCE = 10.5;
const ELEVATION = 3.4;
const APPEARANCE_SPEED = 0.36;

interface PagePlacement {
  position: readonly [number, number, number];
  rotation: readonly [number, number, number];
  /** Atraso da entrada, em fração do tempo total. */
  delay: number;
}

/** De trás para a frente. */
const placements: readonly PagePlacement[] = [
  { position: [1.25, 0.28, -0.7], rotation: [0, -0.18, -0.1], delay: 0.3 },
  { position: [-0.35, 0, 0], rotation: [0, 0.1, 0.035], delay: 0 },
];

/** Folha do currículo, com a própria entrada e o próprio balanço. */
class ResumePage {
  readonly object: Mesh<PlaneGeometry, ShaderMaterial>;
  private readonly opacity = { value: 0 };

  constructor(
    private readonly time: IUniform<number>,
    texture: Texture,
    private readonly placement: PagePlacement,
    private readonly index: number,
  ) {
    this.object = new Mesh(
      new PlaneGeometry(3.4, 4.4, 28, 36),
      new ShaderMaterial({
        uniforms: {
          uTime: time,
          uOpacity: this.opacity,
          uIndex: { value: index },
          uPage: { value: texture },
        },
        transparent: true,
        side: DoubleSide,
        vertexShader: resumePageVertex,
        fragmentShader: resumePageFragment,
      }),
    );
    this.object.renderOrder = 3 + index;
  }

  /** Sobe do mar girando de leve até ficar de frente. */
  update(presence: number, prefersReducedMotion: boolean): void {
    const { position, rotation, delay } = this.placement;
    const progress = smootherStep(clamp((presence - delay) / (1 - delay)));
    const time = prefersReducedMotion ? 0 : this.time.value;
    const phase = this.index * 2.1;
    const pending = prefersReducedMotion ? 0 : 1 - progress;
    this.opacity.value = smootherStep(clamp(progress * 1.6));
    this.object.position.set(
      position[0] + pending * 0.8,
      position[1] - pending * 2.2 + Math.sin(time * 0.8 + phase) * 0.09,
      position[2] - pending * 1.6 + Math.sin(time * 0.5 + phase) * 0.06,
    );
    this.object.rotation.set(
      rotation[0] - pending * 0.7 + Math.sin(time * 0.6 + phase) * 0.035,
      rotation[1] + pending * 1.1 + Math.sin(time * 0.45 + phase) * 0.075,
      rotation[2] + pending * 0.35 + Math.sin(time * 0.52 + phase) * 0.018,
    );
  }
}

/** As duas páginas reais do currículo, flutuando diante do amanhecer. */
export class ResumePages {
  readonly object = new Group();
  private readonly pages: readonly ResumePage[];
  private readonly glow = { value: 0 };
  private presence = 0;

  constructor(
    { uTime }: SalvadorUniforms,
    pixelScale: IUniform<number>,
    pages: { front: Texture; back: Texture },
    isCompact: boolean,
  ) {
    this.pages = [pages.back, pages.front].map(
      (texture, index) => new ResumePage(uTime, texture, placements[index], index),
    );
    const uniforms = { uTime, uOpacity: this.glow, uPixelScale: pixelScale };
    this.object.add(
      this.createGlow(uniforms),
      ...this.pages.map(({ object }) => object),
      this.createSparks(uniforms, isCompact ? 30 : 80),
    );
    this.object.position.copy(placeAround(DAWN_HEADING, ELEVATION, DISTANCE));
    this.object.lookAt(VIEWPOINT);
  }

  reset(): void {
    this.presence = 0;
  }

  update({ deltaSeconds, viewport, prefersReducedMotion }: FrameContext, isPresent: boolean): void {
    this.presence = clamp(this.presence + deltaSeconds * (isPresent ? APPEARANCE_SPEED : -0.6));
    this.object.visible = this.presence > 0.002;
    this.glow.value = smootherStep(this.presence);
    this.pages.forEach((page) => page.update(this.presence, prefersReducedMotion));

    const headingOffset = viewport.isNarrow ? 3.4 : 7.7;
    this.object.position
      .copy(placeAround(DAWN_HEADING + headingOffset, ELEVATION, DISTANCE))
      .setY(VIEWPOINT.y + 0.62);
    this.object.scale.setScalar(viewport.isNarrow ? 0.66 : 0.7);
  }

  private createGlow(uniforms: Record<string, IUniform>): Mesh {
    const glow = new Mesh(
      new PlaneGeometry(9, 9.6),
      new ShaderMaterial({
        ...additiveMaterialOptions,
        uniforms,
        vertexShader: planeVertex,
        fragmentShader: resumeGlowFragment,
      }),
    );
    glow.position.set(0.4, 0.1, -1.2);
    glow.renderOrder = 2.5;
    return glow;
  }

  private createSparks(uniforms: Record<string, IUniform>, count: number): Points {
    const seeds = Array.from({ length: count * 3 }, () => Math.random());
    const sparks = new Points(
      createGeometry({ position: [seeds, 3] }),
      new ShaderMaterial({
        ...additiveMaterialOptions,
        uniforms,
        vertexShader: resumeSparksVertex,
        fragmentShader: resumeSparksFragment,
      }),
    );
    sparks.renderOrder = 5;
    sparks.frustumCulled = false;
    return sparks;
  }
}
