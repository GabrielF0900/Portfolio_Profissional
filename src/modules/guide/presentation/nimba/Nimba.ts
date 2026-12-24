import { Group, MathUtils, type IUniform } from "three";
import { clamp, easeFactor, lerp, smootherStep } from "@/shared/math/interpolation";
import type { FrameContext, Viewport } from "@/shared/three/frame-context";
import type { NimbaShape } from "../../domain/nimba-shape";
import { NimbaGlow } from "./NimbaGlow";
import { NimbaOrb } from "./NimbaOrb";
import { NimbaSpiral } from "./NimbaSpiral";

const DISTANCE = 5;
/** Lado do desenho da bola em relação ao raio da espiral. */
const ORB_SIZE = 1.9;
const CENTERING_SECONDS = 5;
const CENTERED_OPACITY = 0.42;

export interface NimbaView {
  isPresent: boolean;
  /** No canto da tela, acompanhando a visita, em vez de em destaque. */
  isInCorner: boolean;
  /** Mais perto da borda, para dividir a tela com os textos de uma seção. */
  isDocked: boolean;
  /** No centro da tela, na despedida. */
  isCentered: boolean;
  /** De 0 a 1. A luz diminui quando a cena clareia. */
  dimming: number;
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
  dock: NimbaPlacement;
  center: NimbaPlacement;
} {
  return isNarrow
    ? {
        spotlight: { x: 0, y: 0.36, radius: Math.min(0.5, aspect * 0.92) * 0.86 },
        corner: { x: 0.62, y: -0.5, radius: 0.17 },
        dock: { x: 0.8, y: 0.765, radius: 0.085 },
        center: { x: 0, y: 0.2, radius: 0.155 },
      }
    : {
        spotlight: { x: 0.42, y: 0.14, radius: 0.56 },
        corner: { x: 0.8, y: -0.52, radius: 0.165 },
        dock: { x: 0.89, y: -0.62, radius: 0.165 },
        center: { x: 0, y: 0.232, radius: 0.175 },
      };
}

function mixPlacements(
  start: NimbaPlacement,
  end: NimbaPlacement,
  progress: number,
): NimbaPlacement {
  return {
    x: lerp(start.x, end.x, progress),
    y: lerp(start.y, end.y, progress),
    radius: lerp(start.radius, end.radius, progress),
  };
}

/** A guia da visita, desenhada na frente da cena. */
export class Nimba {
  readonly object = new Group();
  private readonly spiral: NimbaSpiral;
  private readonly glow = new NimbaGlow();
  private readonly orb: NimbaOrb;
  private growth = 0;
  private voice = 0;
  private cornerProgress = 0;
  private dockProgress = 0;
  private centerProgress = 0;
  private dimming = 0;
  private elapsed = 0;

  constructor(time: IUniform<number>, isCompact: boolean) {
    this.spiral = new NimbaSpiral(time, isCompact);
    this.orb = new NimbaOrb(time);
    this.object.add(this.orb.object, this.spiral.object, this.glow.object);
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
    const dockStep = deltaSeconds / (prefersReducedMotion ? 0.4 : 3);
    this.dockProgress = clamp(this.dockProgress + (view.isDocked ? dockStep : -dockStep));
    const centerStep = deltaSeconds / (prefersReducedMotion ? 0.4 : CENTERING_SECONDS);
    this.centerProgress = clamp(
      this.centerProgress + (view.isCentered ? centerStep : -centerStep),
    );
    this.dimming = lerp(this.dimming, view.dimming, easeFactor(deltaSeconds, 1.6));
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
    const { spotlight, corner, dock, center } = getPlacements(viewport);
    const centering = smootherStep(this.centerProgress);
    const progress = smootherStep(this.cornerProgress);
    const aside = mixPlacements(corner, dock, smootherStep(this.dockProgress));
    const placement = mixPlacements(mixPlacements(spotlight, aside, progress), center, centering);
    const halfHeight = DISTANCE * Math.tan(MathUtils.degToRad(camera.fov / 2));
    const y = placement.y + Math.sin(this.elapsed * 0.7) * 0.012;
    const radius = placement.radius * halfHeight;
    /* a câmera desloca o centro da imagem; a Nimba compensa para ficar parada na tela */
    const projection = camera.projectionMatrix.elements;

    const { uniforms } = this.spiral;
    uniforms.uCenter.value.set(
      (placement.x + projection[8]) * viewport.aspect * halfHeight,
      (y + projection[9]) * halfHeight,
      -DISTANCE,
    );
    uniforms.uRadius.value = radius;
    uniforms.uGrowth.value = this.growth;
    uniforms.uVoice.value = this.voice;
    const asideOpacity = lerp(1, viewport.isNarrow ? 0.26 : 0.4, progress);
    uniforms.uOpacity.value =
      lerp(asideOpacity, CENTERED_OPACITY, centering) * (1 - 0.45 * this.dimming);
    uniforms.uPixelScale.value = pixelScale;

    this.glow.uniforms.uCenter.value.copy(uniforms.uCenter.value);
    this.glow.uniforms.uSize.value = radius * (1.15 + this.voice * 0.5);
    this.glow.uniforms.uOpacity.value =
      this.growth *
      (0.5 + this.voice * 0.75) *
      lerp(1, 0.45, progress) *
      (1 - 0.6 * this.dimming);

    /* a bola só existe no canto, e se desfaz quando a Nimba vira nuvem ou halo */
    const { uCloudMorph, uHaloMorph } = uniforms;
    const orb = this.orb.uniforms;
    orb.uCenter.value.copy(uniforms.uCenter.value);
    orb.uSize.value = radius * ORB_SIZE * (1 + this.voice * 0.06) * lerp(0.6, 1, progress);
    orb.uVoice.value = this.voice;
    orb.uOpacity.value =
      this.growth * progress * (1 - Math.max(uCloudMorph.value, uHaloMorph.value));
    this.orb.object.visible = orb.uOpacity.value > 0.01;
  }
}
