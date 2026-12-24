import {
  BoxGeometry,
  CatmullRomCurve3,
  ConeGeometry,
  Group,
  Vector3,
  type IUniform,
  type ShaderMaterial,
} from "three";
import { lerp, smoothStep } from "@/shared/math/interpolation";
import { createLightPlane } from "@/shared/three/station/light-plane";
import { createMetalMaterial, createMetalMesh } from "@/shared/three/station/metal";
import type { StationFrame } from "@/shared/three/station/OrbitalStation";
import { createTubeThrough, placed, rotated } from "@/shared/three/station/part-geometry";
import type { StationContext } from "@/shared/three/station/station-context";
import type { Achievement } from "./Achievement";
import climbingLight from "./shaders/climbing-light.chunk.glsl";
import columnGlow from "./shaders/column-glow.chunk.glsl";

const columnHeights = [0.13, 0.22, 0.32, 0.46];
const BASE_HEIGHT = -0.27;
const LIGHT_COLOR = [1, 0.8, 0.5] as const;
const STILL_PROGRESS = 0.7;

const trendPoints = [
  [-0.2, 0.02, 0.06],
  [-0.06, 0.12, 0.06],
  [0.04, 0.1, 0.06],
  [0.22, 0.3, 0.06],
] as const;

/** Colunas que crescem com uma seta por cima: a equipe produziu mais. */
export class GrowthChart implements Achievement {
  readonly object = new Group();
  private readonly columns;
  private readonly trend = new Group();
  private readonly light;
  private readonly trendCurve = new CatmullRomCurve3(
    trendPoints.map((point) => new Vector3(...point)),
  );

  constructor(
    context: StationContext,
    metal: ShaderMaterial,
    private readonly opacity: IUniform<number>,
  ) {
    const columnMetal = createMetalMaterial(context, opacity, { glow: columnGlow });
    this.columns = columnHeights.map((_, index) => {
      const column = createMetalMesh(
        [
          {
            geometry: placed(new BoxGeometry(0.078, 1, 0.078), 0, 0.5, 0),
            color: (_x, y) => [lerp(0.1, 0.42, y), lerp(0.3, 0.78, y), lerp(0.8, 1, y)],
          },
        ],
        columnMetal,
      );
      column.position.set(-0.165 + index * 0.11, BASE_HEIGHT, 0);
      return column;
    });

    const arrowHead = rotated(new ConeGeometry(0.034, 0.08, 14), 0, 0, -0.78);
    this.light = createLightPlane(context, {
      shape: climbingLight,
      color: LIGHT_COLOR,
      size: [0.13, 0.13],
      opacity,
      renderOrder: 6,
    });
    this.trend.add(
      createMetalMesh(
        [
          { geometry: createTubeThrough(trendPoints, 0.01), color: [1.6, 0.86, 0.4] },
          { geometry: placed(arrowHead, 0.235, 0.315, 0.06), color: [2, 1.2, 0.6] },
        ],
        metal,
      ),
      this.light,
    );
    this.object.add(...this.columns, this.trend);
  }

  update({ time, prefersReducedMotion }: StationFrame): void {
    this.columns.forEach((column, index) => {
      const growth = smoothStep(this.opacity.value * 1.6 - 0.35 - index * 0.12);
      const variation = prefersReducedMotion ? 0 : Math.sin(time * 0.9 + index * 0.8) * 0.022;
      column.scale.y = Math.max(0.01, growth * (columnHeights[index] + variation));
    });
    this.trend.visible = this.opacity.value > 0.7;
    this.trend.position.y = Math.sin(time * 0.9 + 2) * 0.008;
    this.moveLight(prefersReducedMotion ? STILL_PROGRESS : (time * 0.38) % 1);
  }

  private moveLight(progress: number): void {
    this.trendCurve.getPoint(progress, this.light.position);
    this.light.position.z += 0.02;
    this.light.material.uniforms.uColor.value
      .setRGB(...LIGHT_COLOR)
      .multiplyScalar(Math.sin(Math.PI * progress));
  }
}
