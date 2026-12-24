import { Group, MathUtils, Points, ShaderMaterial, type IUniform } from "three";
import { clamp } from "@/shared/math/interpolation";
import { createSeededRandom } from "@/shared/math/seeded-random";
import { additiveMaterialOptions } from "@/shared/three/additive-material-options";
import { createGeometry } from "@/shared/three/create-geometry";
import type { FrameContext, Viewport } from "@/shared/three/frame-context";
import type { StationContext } from "@/shared/three/station/station-context";
import { sampleNameStars } from "./sample-name-stars";
import starNameFragment from "./shaders/star-name.frag.glsl";
import starNameVertex from "./shaders/star-name.vert.glsl";

const STAR_SEED = 11;
/** O nome fica preso à vista, a esta distância da câmera. */
const DISTANCE = 5;
const VERTICAL_POSITION = 0.52;
const SPEED = { forming: 0.22, reducedMotion: 3, scattering: -0.6 };

interface NameLayout {
  lines: readonly string[];
  /** Largura do desenho de onde saem as estrelas, em pixels. */
  sampling: { width: number; spacing: number };
}

const wideLayout: NameLayout = {
  lines: ["GABRIEL FALCÃO"],
  sampling: { width: 1800, spacing: 2.5 },
};
const narrowLayout: NameLayout = {
  lines: ["GABRIEL", "FALCÃO"],
  sampling: { width: 900, spacing: 2.7 },
};

/** Largura do nome em meias alturas de tela. */
function getNameWidth({ isNarrow, aspect }: Viewport): number {
  return Math.min((isNarrow ? 1.72 : 1.4) * aspect, 2.9);
}

/** GABRIEL FALCÃO escrito com estrelas, no céu da despedida. */
export class StarName {
  readonly object = new Group();
  private readonly progress = { value: 0 };
  private readonly width = { value: 1 };
  private readonly height = { value: 0 };
  private readonly wideName: Points;
  private readonly narrowName: Points;

  constructor(context: StationContext) {
    this.wideName = this.createName(context, wideLayout);
    this.narrowName = this.createName(context, narrowLayout);
    this.object.add(this.wideName, this.narrowName);
  }

  /** De 0, estrelas espalhadas, a 1, nome inteiro. */
  get formation(): number {
    return this.progress.value;
  }

  reset(): void {
    this.progress.value = 0;
  }

  update({ deltaSeconds, prefersReducedMotion, viewport, camera }: FrameContext, isForming: boolean) {
    const formingSpeed = prefersReducedMotion ? SPEED.reducedMotion : SPEED.forming;
    const speed = isForming ? formingSpeed : SPEED.scattering;
    this.progress.value = clamp(this.progress.value + deltaSeconds * speed);
    this.object.visible = this.progress.value > 0.004;
    const halfHeight = DISTANCE * Math.tan(MathUtils.degToRad(camera.fov / 2));
    this.width.value = getNameWidth(viewport) * halfHeight;
    this.height.value = VERTICAL_POSITION * halfHeight;
    this.wideName.visible = !viewport.isNarrow;
    this.narrowName.visible = viewport.isNarrow;
  }

  private createName({ uniforms, pixelScale }: StationContext, layout: NameLayout): Points {
    const random = createSeededRandom(STAR_SEED);
    const { positions, accents } = sampleNameStars(layout.lines, layout.sampling, random);
    const seeds = accents.flatMap(() => [random(), random(), random(), random()]);
    const nameUniforms: Record<string, IUniform> = {
      uTime: uniforms.uTime,
      uPixelScale: pixelScale,
      uProgress: this.progress,
      uWidth: this.width,
      uHeight: this.height,
    };
    const name = new Points(
      createGeometry({ position: [positions, 3], aSeed: [seeds, 4], aAccent: [accents, 1] }),
      new ShaderMaterial({
        ...additiveMaterialOptions,
        depthTest: false,
        defines: { DISTANCE: DISTANCE.toFixed(1) },
        uniforms: nameUniforms,
        vertexShader: starNameVertex,
        fragmentShader: starNameFragment,
      }),
    );
    name.renderOrder = 7;
    return name;
  }
}
