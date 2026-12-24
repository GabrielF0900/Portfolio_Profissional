import {
  CatmullRomCurve3,
  Group,
  Mesh,
  Points,
  ShaderMaterial,
  TubeGeometry,
  Vector3,
  type BufferGeometry,
} from "three";
import { clamp } from "@/shared/math/interpolation";
import { additiveMaterialOptions } from "@/shared/three/additive-material-options";
import { createGeometry } from "@/shared/three/create-geometry";
import type { FrameContext } from "@/shared/three/frame-context";
import { toGlobePosition } from "@/shared/three/geographic-coordinates";
import type { StationContext } from "@/shared/three/station/station-context";
import { cityLinksData, connectedCitiesData } from "../../../infrastructure/connected-cities-data";
import cityLightFragment from "./shaders/city-light.frag.glsl";
import cityLightVertex from "./shaders/city-light.vert.glsl";
import cityLinkFragment from "./shaders/city-link.frag.glsl";
import cityLinkVertex from "./shaders/city-link.vert.glsl";

const LINK_RADIUS = 0.0036;
const GROUND_RADIUS = 1.002;
/** As ligações longas sobem mais. */
const LINK_HEIGHT = { minimum: 0.03, perRadian: 0.2 };
const GROWTH_SPEED = { regular: 0.3, reducedMotion: 3, hiding: -1.1 };
const DIMMED_BRIGHTNESS = 0.38;

/** Arco de luz pela curva mais curta entre duas cidades. */
function createLinkCurve(start: Vector3, end: Vector3, segments: number): CatmullRomCurve3 {
  const angle = start.angleTo(end);
  const height = (LINK_HEIGHT.minimum + angle * LINK_HEIGHT.perRadian) / 2;
  const points = Array.from({ length: segments + 1 }, (_, index) => {
    const progress = index / segments;
    return start
      .clone()
      .multiplyScalar(Math.sin((1 - progress) * angle) / Math.sin(angle))
      .addScaledVector(end, Math.sin(progress * angle) / Math.sin(angle))
      .multiplyScalar(GROUND_RADIUS + height * 4 * progress * (1 - progress));
  });
  return new CatmullRomCurve3(points);
}

/** Todas as ligações em uma só malha. Cada vértice guarda de que ligação ele faz parte. */
function createLinksGeometry(isCompact: boolean): BufferGeometry {
  const segments = isCompact ? 40 : 72;
  const positions: number[] = [];
  const normals: number[] = [];
  const links: number[] = [];
  const indices: number[] = [];
  cityLinksData.forEach(([from, to], link) => {
    const start = toGlobePosition(connectedCitiesData[from]);
    const end = toGlobePosition(connectedCitiesData[to]);
    const tube = new TubeGeometry(createLinkCurve(start, end, segments), segments, LINK_RADIUS, 8);
    const { position, normal, uv } = tube.attributes;
    const firstVertex = positions.length / 3;
    for (let i = 0; i < position.count; i++) {
      positions.push(position.getX(i), position.getY(i), position.getZ(i));
      normals.push(normal.getX(i), normal.getY(i), normal.getZ(i));
      links.push(uv.getX(i), link, Number(from !== "salvador"));
    }
    for (const index of tube.index!.array) indices.push(firstVertex + index);
  });
  const geometry = createGeometry({
    position: [positions, 3],
    normal: [normals, 3],
    aLink: [links, 3],
  });
  geometry.setIndex(indices);
  return geometry;
}

function createCitiesGeometry(): BufferGeometry {
  const cities = Object.values(connectedCitiesData);
  return createGeometry({
    position: [cities.flatMap((city) => toGlobePosition(city, 1.003).toArray()), 3],
    aCity: [cities.map((_, index) => index), 1],
  });
}

/** Linhas de luz que saem de Salvador e alcançam o mundo inteiro. */
export class ConnectedNetwork {
  readonly object = new Group();
  private readonly progress = { value: 0 };
  private readonly brightness = { value: 1 };

  constructor({ uniforms, pixelScale, isCompact }: StationContext) {
    const sharedUniforms = {
      uTime: uniforms.uTime,
      uProgress: this.progress,
      uBrightness: this.brightness,
    };
    const links = new Mesh(
      createLinksGeometry(isCompact),
      new ShaderMaterial({
        ...additiveMaterialOptions,
        uniforms: sharedUniforms,
        vertexShader: cityLinkVertex,
        fragmentShader: cityLinkFragment,
      }),
    );
    links.renderOrder = 4;
    const cities = new Points(
      createCitiesGeometry(),
      new ShaderMaterial({
        ...additiveMaterialOptions,
        uniforms: { ...sharedUniforms, uPixelScale: pixelScale },
        vertexShader: cityLightVertex,
        fragmentShader: cityLightFragment,
      }),
    );
    cities.renderOrder = 5;
    this.object.add(links, cities);
  }

  reset(): void {
    this.progress.value = 0;
  }

  update(
    { deltaSeconds, prefersReducedMotion }: FrameContext,
    { isLit, isDimmed }: { isLit: boolean; isDimmed: boolean },
  ): void {
    const growth = prefersReducedMotion ? GROWTH_SPEED.reducedMotion : GROWTH_SPEED.regular;
    const speed = isLit ? growth : GROWTH_SPEED.hiding;
    this.progress.value = clamp(this.progress.value + deltaSeconds * speed);
    const brightness = isDimmed ? DIMMED_BRIGHTNESS : 1;
    this.brightness.value +=
      (brightness - this.brightness.value) * (1 - Math.exp(-deltaSeconds * 2));
    this.object.visible = this.progress.value > 0.01;
  }
}
