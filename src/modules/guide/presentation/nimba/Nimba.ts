import { Group, MathUtils, type IUniform } from "three";
import { easeFactor, lerp, smootherStep } from "@/shared/math/interpolation";
import type { FrameContext, Viewport } from "@/shared/three/frame-context";
import type { NimbaShape } from "../../domain/nimba-shape";
import { NimbaGlow } from "./NimbaGlow";
import { NimbaSpiral } from "./NimbaSpiral";

const DISTANCE = 5;

export interface NimbaView {
  isPresent: boolean;
  /** No canto da tela, acompanhando a visita, em vez de em destaque. */
  isInCorner: boolean;
  shape: NimbaShape;
  voiceLevel: number;
}

/** Posição e raio em fração da tela. */
interface NimbaPlacement {
  x: number;
  y: number;
  radius: number;
}

function getPlacements({ isNarrow, aspect }: Viewport): {
  spotlight: NimbaPlacement;
  corner: NimbaPlacement;
} {
  return isNarrow
    ? {
        spotlight: { x: 0, y: 0.36, radius: Math.min(0.5, aspect * 0.92) * 0.86 },
        corner: { x: 0.62, y: -0.5, radius: 0.17 },
      }
    : {
        spotlight: { x: 0.42, y: 0.14, radius: 0.56 },
        corner: { x: 0.8, y: -0.52, radius: 0.165 },
      };
}

/** A guia da visita, desenhada na frente da cena. */
export class Nimba {
  readonly object = new Group();
  private readonly spiral: NimbaSpiral;
  private readonly glow = new NimbaGlow();
  private growth = 0;
  private voice = 0;
  private cornerProgress = 0;
  private elapsed = 0;

  constructor(time: IUniform<number>, isCompact: boolean) {
    this.spiral = new NimbaSpiral(time, isCompact);
    this.object.add(this.spiral.object, this.glow.object);
  }

  reduceDetail(): void {
    this.spiral.hideSilk();
  }

  update(frame: FrameContext, view: NimbaView): void {
    const { deltaSeconds, prefersReducedMotion } = frame;
    this.elapsed += deltaSeconds;
    this.growth = lerp(
      this.growth,
      Number(view.isPresent),
      easeFactor(deltaSeconds, prefersReducedMotion ? 4 : 0.95),
    );
    this.cornerProgress = lerp(
      this.cornerProgress,
      Number(view.isInCorner),
      easeFactor(deltaSeconds, 1.5),
    );
    /* a voz sobe rápido e desce devagar */
    const voiceSpeed = view.voiceLevel > this.voice ? 16 : 7;
    this.voice = lerp(this.voice, view.voiceLevel, easeFactor(deltaSeconds, voiceSpeed));

    this.object.visible = this.growth > 0.01;
    this.morph(view.shape, easeFactor(deltaSeconds, prefersReducedMotion ? 4 : 1.7));
    this.place(frame);
  }

  private morph(shape: NimbaShape, ease: number): void {
    const { uCloudMorph, uHaloMorph } = this.spiral.uniforms;
    uCloudMorph.value = lerp(uCloudMorph.value, Number(shape === "cloud"), ease);
    uHaloMorph.value = lerp(uHaloMorph.value, Number(shape === "halo"), ease);
  }

  private place({ camera, viewport, pixelScale }: FrameContext): void {
    const { spotlight, corner } = getPlacements(viewport);
    const progress = smootherStep(this.cornerProgress);
    const halfHeight = DISTANCE * Math.tan(MathUtils.degToRad(camera.fov / 2));
    const x = lerp(spotlight.x, corner.x, progress);
    const y = lerp(spotlight.y, corner.y, progress) + Math.sin(this.elapsed * 0.7) * 0.012;
    const radius = lerp(spotlight.radius, corner.radius, progress) * halfHeight;
    /* a câmera desloca o centro da imagem; a Nimba compensa para ficar parada na tela */
    const projection = camera.projectionMatrix.elements;

    const { uniforms } = this.spiral;
    uniforms.uCenter.value.set(
      (x + projection[8]) * viewport.aspect * halfHeight,
      (y + projection[9]) * halfHeight,
      -DISTANCE,
    );
    uniforms.uRadius.value = radius;
    uniforms.uGrowth.value = this.growth;
    uniforms.uVoice.value = this.voice;
    uniforms.uOpacity.value = lerp(1, 0.62, progress);
    uniforms.uPixelScale.value = pixelScale;

    this.glow.uniforms.uCenter.value.copy(uniforms.uCenter.value);
    this.glow.uniforms.uSize.value = radius * (1.15 + this.voice * 0.5);
    this.glow.uniforms.uOpacity.value =
      this.growth * (0.5 + this.voice * 0.75) * lerp(1, 0.8, progress);
  }
}
