import { Group, Mesh, PlaneGeometry, Points, ShaderMaterial, type IUniform } from "three";
import { additiveMaterialOptions } from "@/shared/three/additive-material-options";
import { createLightDust } from "@/shared/three/station/light-dust";
import { createLightPlane } from "@/shared/three/station/light-plane";
import { createMetalMaterial, createMetalMesh } from "@/shared/three/station/metal";
import type { StationFrame } from "@/shared/three/station/OrbitalStation";
import planeVertex from "@/shared/three/station/shaders/plane.vert.glsl";
import type { StationContext } from "@/shared/three/station/station-context";
import { createDialParts, createNeedleParts, createOuterRingParts } from "./compass-parts";
import { CompassNeedle } from "./CompassNeedle";
import { createGuideLightsGeometry } from "./guide-lights";
import compassChartFragment from "./shaders/compass-chart.frag.glsl";
import compassDust from "./shaders/compass-dust.chunk.glsl";
import guideLightsFragment from "./shaders/guide-lights.frag.glsl";
import guideLightsVertex from "./shaders/guide-lights.vert.glsl";
import needleTip from "./shaders/needle-tip.chunk.glsl";

const TILT = -0.74;
const HEIGHT = 0.12;

/** Bússola da Rumo: a agulha passeia pelas seis áreas e acende os seus guias. */
export class Compass {
  readonly object = new Group();
  private readonly needle = new CompassNeedle();
  private readonly needleObject = new Group();
  private readonly outerRing;
  private readonly activeArea = { value: 0 };
  private readonly needleAngle = { value: 0 };

  constructor(
    private readonly context: StationContext,
    private readonly opacity: IUniform<number>,
  ) {
    const metal = createMetalMaterial(context, opacity);
    this.outerRing = createMetalMesh(createOuterRingParts(), metal);
    const tip = createLightPlane(context, {
      shape: needleTip,
      color: [1, 0.68, 0.34],
      size: [0.22, 0.22],
      opacity,
      renderOrder: 6,
    });
    tip.position.set(0, 0.49, 0.01);
    this.needleObject.add(createMetalMesh(createNeedleParts(), metal), tip);
    this.needleObject.position.z = 0.085;

    this.object.add(
      createMetalMesh(createDialParts(), metal),
      this.outerRing,
      this.createChart(),
      this.createGuideLights(),
      this.needleObject,
      createLightDust(context, {
        motion: compassDust,
        count: context.isCompact ? 30 : 70,
        color: [0.55, 0.8, 1],
        size: 8,
        opacity,
      }),
    );
    this.object.rotation.x = TILT;
  }

  update({ time, deltaSeconds, prefersReducedMotion }: StationFrame): void {
    this.needle.update(time, deltaSeconds, prefersReducedMotion);
    this.needleObject.rotation.z = this.needle.angle;
    this.activeArea.value = this.needle.activeArea;
    this.needleAngle.value = this.needle.angle;
    this.outerRing.rotation.z = -time * 0.07;
    this.object.rotation.z = Math.sin(time * 0.2) * 0.1;
    this.object.rotation.y = Math.sin(time * 0.31) * 0.1;
    this.object.position.y = HEIGHT + Math.sin(time * 0.6) * 0.01;
  }

  /** Fundo vivo: área acesa, varredura, ondas e carta de navegação. */
  private createChart(): Mesh {
    const { uTime, uNoise } = this.context.uniforms;
    const chart = new Mesh(
      new PlaneGeometry(1.2, 1.2),
      new ShaderMaterial({
        ...additiveMaterialOptions,
        uniforms: {
          uTime,
          uNoise,
          uOpacity: this.opacity,
          uActiveArea: this.activeArea,
          uNeedleAngle: this.needleAngle,
        },
        vertexShader: planeVertex,
        fragmentShader: compassChartFragment,
      }),
    );
    chart.position.z = -0.008;
    chart.renderOrder = 4;
    return chart;
  }

  private createGuideLights(): Points {
    const lights = new Points(
      createGuideLightsGeometry(),
      new ShaderMaterial({
        ...additiveMaterialOptions,
        uniforms: {
          uTime: this.context.uniforms.uTime,
          uOpacity: this.opacity,
          uPixelScale: this.context.pixelScale,
          uActiveArea: this.activeArea,
        },
        vertexShader: guideLightsVertex,
        fragmentShader: guideLightsFragment,
      }),
    );
    lights.renderOrder = 6;
    return lights;
  }
}
