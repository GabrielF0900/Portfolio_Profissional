import { DoubleSide, Group, Mesh, PlaneGeometry, ShaderMaterial, type Texture } from "three";
import { clamp, smootherStep } from "@/shared/math/interpolation";
import type { FrameContext } from "@/shared/three/frame-context";
import { DAWN_HEADING, placeAround, VIEWPOINT } from "../salvador-layout";
import type { SalvadorUniforms } from "../salvador-uniforms";
import resumePageFragment from "./shaders/resume-page.frag.glsl";
import resumePageVertex from "./shaders/resume-page.vert.glsl";

const DISTANCE = 10.5;
const ELEVATION = 3.4;

/** As duas páginas reais do currículo, flutuando diante do amanhecer. */
export class ResumePages {
  readonly object = new Group();
  private readonly opacity = { value: 0 };

  constructor(
    private readonly salvador: SalvadorUniforms,
    pages: { front: Texture; back: Texture },
  ) {
    const back = this.createPage(pages.back);
    back.position.set(1.25, 0.28, -0.7);
    back.rotation.set(0, -0.18, -0.1);
    back.renderOrder = 3;
    const front = this.createPage(pages.front);
    front.position.set(-0.35, 0, 0);
    front.rotation.set(0, 0.1, 0.035);
    front.renderOrder = 4;
    this.object.add(back, front);
    this.object.position.copy(placeAround(DAWN_HEADING, ELEVATION, DISTANCE));
    this.object.lookAt(VIEWPOINT);
  }

  reset(): void {
    this.opacity.value = 0;
  }

  update({ deltaSeconds, viewport, prefersReducedMotion }: FrameContext, isPresent: boolean): void {
    this.opacity.value = clamp(this.opacity.value + deltaSeconds * (isPresent ? 0.42 : -0.6));
    this.object.visible = this.opacity.value > 0.002;

    const headingOffset = viewport.isNarrow ? 3.4 : 7.7;
    const floating = prefersReducedMotion
      ? 0
      : Math.sin(this.salvador.uTime.value * 0.7) * 0.08;
    const rising = (1 - smootherStep(this.opacity.value)) * 1.6;
    this.object.position
      .copy(placeAround(DAWN_HEADING + headingOffset, ELEVATION, DISTANCE))
      .setY(VIEWPOINT.y + 0.62 + floating - rising);
    this.object.scale.setScalar(viewport.isNarrow ? 0.66 : 0.7);
  }

  private createPage(texture: Texture): Mesh {
    return new Mesh(
      new PlaneGeometry(3.4, 4.4, 24, 24),
      new ShaderMaterial({
        uniforms: {
          uTime: this.salvador.uTime,
          uOpacity: this.opacity,
          uPage: { value: texture },
        },
        transparent: true,
        side: DoubleSide,
        vertexShader: resumePageVertex,
        fragmentShader: resumePageFragment,
      }),
    );
  }
}
