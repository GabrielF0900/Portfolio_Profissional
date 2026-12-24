import {
  Group,
  LineSegments,
  Mesh,
  PlaneGeometry,
  Points,
  ShaderMaterial,
  TubeGeometry,
  type CatmullRomCurve3,
  type IUniform,
} from "three";
import { clamp, smoothStep } from "@/shared/math/interpolation";
import { additiveMaterialOptions } from "@/shared/three/additive-material-options";
import { createGeometry } from "@/shared/three/create-geometry";
import type { StationContext } from "@/shared/three/station/station-context";
import { createCurveTexture, createRouteCurve, findStationFractions } from "./create-route-curve";
import auraColor from "./shaders/aura-color.chunk.glsl";
import beamColor from "./shaders/beam-color.chunk.glsl";
import beamHeadFragment from "./shaders/beam-head.frag.glsl";
import beamHeadVertex from "./shaders/beam-head.vert.glsl";
import curvePosition from "./shaders/curve-position.chunk.glsl";
import dataPacketsFragment from "./shaders/data-packets.frag.glsl";
import dataPacketsVertex from "./shaders/data-packets.vert.glsl";
import routeTubeFragment from "./shaders/route-tube.frag.glsl";
import routeTubeVertex from "./shaders/route-tube.vert.glsl";
import routeVisibility from "./shaders/route-visibility.chunk.glsl";
import strandsFragment from "./shaders/strands.frag.glsl";
import strandsVertex from "./shaders/strands.vert.glsl";

export interface LightRouteView {
  /** Estação em visita, ou null com a rota inteira à vista. */
  stationIndex: number | null;
  isGrowing: boolean;
  /** Quanto a câmera já se aproximou da seção, de 0 a 1. */
  presence: number;
  prefersReducedMotion: boolean;
}

const CURVE_SAMPLES = 512;
const BEAM_RADIUS = 0.00105;
const AURA_RADIUS = 0.0062;
/** Quanto a luz passa da estação em visita. */
const LEAD = 0.055;
const GROWTH_SPEED = { overview: 0.17, station: 0.09, retreat: 0.22 };
const BEAM_ORDER = 3.7;

function createStrandsGeometry(strandCount: number, segmentCount: number) {
  const positions: number[] = [];
  for (let strand = 0; strand < strandCount; strand++) {
    for (let segment = 0; segment < segmentCount; segment++) {
      positions.push(segment / segmentCount, strand, 0, (segment + 1) / segmentCount, strand, 0);
    }
  }
  return createGeometry({ position: [positions, 3] });
}

/** Rota de luz que sai de Salvador e liga as estações da Experiência. */
export class LightRoute {
  readonly object = new Group();
  /** Fração do caminho em que cada estação está. */
  readonly stationFractions: readonly number[];
  private readonly curve: CatmullRomCurve3;
  private readonly head: Mesh<PlaneGeometry, ShaderMaterial>;
  private readonly headOpacity = { value: 0 };
  private readonly uniforms: Record<string, IUniform> & {
    uLitFraction: IUniform<number>;
    uActiveFraction: IUniform<number>;
    uOpacity: IUniform<number>;
  };

  constructor(private readonly context: StationContext) {
    this.curve = createRouteCurve();
    this.stationFractions = findStationFractions(this.curve);
    this.uniforms = {
      uTime: context.uniforms.uTime,
      uNoise: context.uniforms.uNoise,
      uPixelScale: context.pixelScale,
      uCurve: { value: createCurveTexture(this.curve, CURVE_SAMPLES) },
      uLitFraction: { value: 0 },
      uActiveFraction: { value: 0 },
      uOpacity: { value: 1 },
    };
    this.head = this.createHead();
    this.object.add(
      this.createTube(BEAM_RADIUS, 8, beamColor),
      this.createTube(AURA_RADIUS, 14, auraColor),
      this.createStrands(),
      this.createDataPackets(),
      this.head,
    );
  }

  get litFraction(): number {
    return this.uniforms.uLitFraction.value;
  }

  reset(): void {
    this.uniforms.uLitFraction.value = 0;
    this.uniforms.uActiveFraction.value = 0;
  }

  update(deltaSeconds: number, view: LightRouteView): void {
    this.uniforms.uOpacity.value = smoothStep(view.presence * 3);
    this.headOpacity.value = smoothStep(view.presence);
    this.focusOnStation(deltaSeconds, view.stationIndex);
    if (view.isGrowing) this.grow(deltaSeconds, view);
    this.curve.getPointAt(clamp(this.litFraction, 0, 0.999), this.head.position);
  }

  /** O trecho já percorrido fica mais escuro atrás da estação em visita. */
  private focusOnStation(deltaSeconds: number, stationIndex: number | null): void {
    const { uActiveFraction } = this.uniforms;
    const target = stationIndex === null ? 0 : this.stationFractions[stationIndex];
    const difference = target - uActiveFraction.value;
    const isBetweenStations = target > 0 && uActiveFraction.value > 0;
    uActiveFraction.value += isBetweenStations
      ? difference * (1 - Math.exp(-deltaSeconds * 1.1))
      : clamp(difference, -deltaSeconds * 0.12, deltaSeconds * 0.12);
  }

  private grow(deltaSeconds: number, view: LightRouteView): void {
    const { uLitFraction } = this.uniforms;
    const { stationIndex, prefersReducedMotion } = view;
    const target =
      stationIndex === null ? 1 : Math.min(1, this.stationFractions[stationIndex] + LEAD);
    if (prefersReducedMotion) {
      uLitFraction.value = target;
      return;
    }
    const speed = stationIndex === null ? GROWTH_SPEED.overview : GROWTH_SPEED.station;
    uLitFraction.value += clamp(
      target - uLitFraction.value,
      -deltaSeconds * GROWTH_SPEED.retreat,
      deltaSeconds * speed,
    );
  }

  private createTube(radius: number, sides: number, colorChunk: string): Mesh {
    const segments = this.context.isCompact ? 260 : 420;
    const tube = new Mesh(
      new TubeGeometry(this.curve, segments, radius, sides, false),
      new ShaderMaterial({
        ...additiveMaterialOptions,
        uniforms: this.uniforms,
        vertexShader: routeTubeVertex,
        fragmentShader: routeVisibility + colorChunk + routeTubeFragment,
      }),
    );
    tube.renderOrder = BEAM_ORDER;
    return tube;
  }

  /** Fios trançados em volta do feixe, que ondulam. */
  private createStrands(): LineSegments {
    const { isCompact } = this.context;
    const strands = new LineSegments(
      createStrandsGeometry(isCompact ? 4 : 9, isCompact ? 300 : CURVE_SAMPLES),
      new ShaderMaterial({
        ...additiveMaterialOptions,
        uniforms: this.uniforms,
        defines: this.curveDefines,
        vertexShader: curvePosition + strandsVertex,
        fragmentShader: routeVisibility + strandsFragment,
      }),
    );
    strands.renderOrder = BEAM_ORDER;
    return strands;
  }

  /** Dados que viajam pela rota. */
  private createDataPackets(): Points {
    const count = this.context.isCompact ? 320 : 1000;
    const seeds = Array.from({ length: count * 3 }, () => Math.random());
    const packets = new Points(
      createGeometry({ position: [seeds, 3] }),
      new ShaderMaterial({
        ...additiveMaterialOptions,
        uniforms: this.uniforms,
        defines: this.curveDefines,
        vertexShader: curvePosition + routeVisibility + dataPacketsVertex,
        fragmentShader: dataPacketsFragment,
      }),
    );
    packets.renderOrder = 6;
    return packets;
  }

  private createHead(): Mesh<PlaneGeometry, ShaderMaterial> {
    const head = new Mesh(
      new PlaneGeometry(1, 1),
      new ShaderMaterial({
        ...additiveMaterialOptions,
        uniforms: { uTime: this.context.uniforms.uTime, uOpacity: this.headOpacity },
        vertexShader: beamHeadVertex,
        fragmentShader: beamHeadFragment,
      }),
    );
    head.renderOrder = 6;
    return head;
  }

  private get curveDefines(): Record<string, string> {
    return { CURVE_LAST_SAMPLE: `${CURVE_SAMPLES - 1}.` };
  }
}
