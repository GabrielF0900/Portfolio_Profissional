import {
  AdditiveBlending,
  DoubleSide,
  Group,
  Mesh,
  Points,
  ShaderMaterial,
  type IUniform,
} from "three";
import { clamp, lerp } from "@/shared/math/interpolation";
import { createSeededRandom } from "@/shared/math/seeded-random";
import { createGeometry } from "@/shared/three/create-geometry";
import { disableFrustumCulling } from "@/shared/three/disable-frustum-culling";
import { VIEWPOINT } from "../salvador-layout";
import type { SalvadorUniforms } from "../salvador-uniforms";
import { lightingChunks } from "../shaders/lighting-chunks";
import cityLightsFragment from "./shaders/city-lights.frag.glsl";
import cityLightsVertex from "./shaders/city-lights.vert.glsl";
import coastHillsFragment from "./shaders/coast-hills.frag.glsl";
import coastHillsVertex from "./shaders/coast-hills.vert.glsl";

const COAST_RADIUS = 118;
const HILL_STEPS = 180;
/** Rumo do farol: as luzes da cidade se acendem a partir dele. */
const LIGHTHOUSE_ANGLE = 0.34;

function getHillHeight(angle: number): number {
  const outline =
    1.2 +
    2.6 * Math.pow(0.5 + 0.5 * Math.sin(angle * 5.3 + 1.2), 1.4) +
    1.3 * (0.5 + 0.5 * Math.sin(angle * 13.1)) +
    0.5 * Math.sin(angle * 31);
  return outline * getCoastPresence(angle);
}

/** A costa some aos poucos nas duas pontas. */
function getCoastPresence(angle: number): number {
  return clamp((angle + 1.02) / 0.35) * clamp((0.98 - angle) / 0.4);
}

function placeOnCoast(angle: number, height: number, radius: number): number[] {
  return [Math.sin(angle) * radius, height, VIEWPOINT.z - Math.cos(angle) * radius];
}

function createHills(uniforms: SalvadorUniforms): Mesh {
  const positions: number[] = [];
  const indices: number[] = [];
  for (let step = 0; step <= HILL_STEPS; step++) {
    const angle = lerp(-1.04, 1, step / HILL_STEPS);
    positions.push(
      ...placeOnCoast(angle, -0.4, COAST_RADIUS),
      ...placeOnCoast(angle, getHillHeight(angle), COAST_RADIUS),
    );
    if (step === HILL_STEPS) continue;
    const vertex = step * 2;
    indices.push(vertex, vertex + 2, vertex + 1, vertex + 1, vertex + 2, vertex + 3);
  }
  const geometry = createGeometry({ position: [positions, 3] });
  geometry.setIndex(indices);

  return new Mesh(
    geometry,
    new ShaderMaterial({
      uniforms,
      side: DoubleSide,
      vertexShader: coastHillsVertex,
      fragmentShader: lightingChunks + coastHillsFragment,
    }),
  );
}

function createCityLights(
  uniforms: SalvadorUniforms,
  pixelScale: IUniform<number>,
  count: number,
): Points {
  const random = createSeededRandom(12);
  const positions: number[] = [];
  const traits: number[] = [];
  for (let i = 0; i < count; i++) {
    const angle = lerp(-1, 0.95, random());
    if (random() > getCoastPresence(angle)) continue;
    const height = 0.12 + Math.pow(random(), 1.5) * getHillHeight(angle) * 0.96;
    positions.push(...placeOnCoast(angle, height, COAST_RADIUS - 1 - random() * 2));
    traits.push(random(), clamp(Math.abs(angle - LIGHTHOUSE_ANGLE) / 1.35), random());
  }

  const lights = new Points(
    createGeometry({ position: [positions, 3], aTraits: [traits, 3] }),
    new ShaderMaterial({
      uniforms: { ...uniforms, uPixelScale: pixelScale },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      vertexShader: cityLightsVertex,
      fragmentShader: cityLightsFragment,
    }),
  );
  lights.renderOrder = 2;
  return lights;
}

/** Morros ao longe e as luzes de Salvador. */
export function createCoast(
  uniforms: SalvadorUniforms,
  pixelScale: IUniform<number>,
  isCompact: boolean,
): Group {
  const coast = new Group();
  coast.add(createHills(uniforms), createCityLights(uniforms, pixelScale, isCompact ? 900 : 2200));
  disableFrustumCulling(coast);
  return coast;
}
