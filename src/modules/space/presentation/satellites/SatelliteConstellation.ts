import {
  AdditiveBlending,
  BoxGeometry,
  BufferGeometry,
  Float32BufferAttribute,
  Group,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  Points,
  ShaderMaterial,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { disableFrustumCulling } from "@/shared/three/disable-frustum-culling";
import type { SpaceUniforms } from "../space-uniforms";
import bodiesFragment from "./shaders/satellite-bodies.frag.glsl";
import bodiesVertex from "./shaders/satellite-bodies.vert.glsl";
import satelliteOrbitChunk from "./shaders/satellite-orbit.chunk.glsl";
import pointsFragment from "./shaders/satellite-points.frag.glsl";
import pointsVertex from "./shaders/satellite-points.vert.glsl";

/** Ângulo do plano orbital, posição na volta e variação de altitude. */
type SatelliteOrbit = [planeAngle: number, phase: number, altitudeOffset: number];

const ORBITAL_PLANES = 72;
const SATELLITES_PER_PLANE = 22;
const LAUNCH_TRAIN_SIZE = 26;

function createOrbits(): { bodies: SatelliteOrbit[]; points: SatelliteOrbit[] } {
  const bodies: SatelliteOrbit[] = [];
  const points: SatelliteOrbit[] = [];

  for (let plane = 0; plane < ORBITAL_PLANES; plane++) {
    const planePhase = ((plane * 39) % ORBITAL_PLANES) / ORBITAL_PLANES / SATELLITES_PER_PLANE;
    for (let slot = 0; slot < SATELLITES_PER_PLANE; slot++) {
      const orbit: SatelliteOrbit = [
        (plane / ORBITAL_PLANES) * 2 * Math.PI,
        (slot / SATELLITES_PER_PLANE + planePhase) * 2 * Math.PI,
        ((plane * 7) % 5) * 0.003,
      ];
      const hasDetailedBody = plane % 6 === 0 && slot % 2 === 0;
      (hasDetailedBody ? bodies : points).push(orbit);
    }
  }

  /* um trem de satélites recém-lançado, em fila */
  for (let i = 0; i < LAUNCH_TRAIN_SIZE; i++) points.push([4.05, 0.9 - i * 0.021, -0.006]);
  return { bodies, points };
}

function createPart(
  size: [number, number, number],
  offset: [number, number, number],
  isSolarPanel: boolean,
): BoxGeometry {
  const part = new BoxGeometry(...size);
  part.translate(...offset);
  const flags = new Array(part.attributes.position.count).fill(isSolarPanel ? 1 : 0);
  part.setAttribute("aIsSolarPanel", new Float32BufferAttribute(flags, 1));
  return part;
}

/** Placa chata, com antena e uma asa solar longa. */
function createBodiesGeometry(orbits: SatelliteOrbit[]): InstancedBufferGeometry {
  const body = mergeGeometries([
    createPart([0.9, 0.1, 0.5], [0, 0, 0], false),
    createPart([0.42, 0.03, 1.9], [0, 0.12, 1.25], true),
    createPart([0.06, 0.12, 0.06], [0, 0.06, 0.28], false),
  ]);
  const geometry = new InstancedBufferGeometry();
  geometry.setIndex(body.index);
  for (const [name, attribute] of Object.entries(body.attributes)) {
    geometry.setAttribute(name, attribute);
  }
  geometry.setAttribute(
    "aOrbit",
    new InstancedBufferAttribute(new Float32Array(orbits.flat()), 3),
  );
  geometry.instanceCount = orbits.length;
  return geometry;
}

/**
 * Constelação inspirada na Starlink: 72 planos, 22 satélites em cada, inclinação de 53 graus.
 * A altitude é proporcional (550 km) e os corpos são ampliados para aparecer.
 */
export class SatelliteConstellation {
  readonly object = new Group();
  private readonly uniforms;
  private readonly bodies: Mesh;

  constructor(space: SpaceUniforms) {
    this.uniforms = { ...space, uOpacity: { value: 0 }, uPixelScale: { value: 1 } };
    const orbits = createOrbits();

    const pointsGeometry = new BufferGeometry();
    pointsGeometry.setAttribute(
      "position",
      new Float32BufferAttribute(orbits.points.flat(), 3),
    );
    const points = new Points(
      pointsGeometry,
      new ShaderMaterial({
        uniforms: this.uniforms,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        vertexShader: satelliteOrbitChunk + pointsVertex,
        fragmentShader: pointsFragment,
      }),
    );
    this.bodies = new Mesh(
      createBodiesGeometry(orbits.bodies),
      new ShaderMaterial({
        uniforms: this.uniforms,
        transparent: true,
        vertexShader: satelliteOrbitChunk + bodiesVertex,
        fragmentShader: bodiesFragment,
      }),
    );

    this.object.add(points, this.bodies);
    this.object.children.forEach((child) => (child.renderOrder = 3));
    disableFrustumCulling(this.object);
  }

  update(pixelScale: number, opacity: number): void {
    this.object.visible = opacity > 0.01;
    this.uniforms.uOpacity.value = opacity;
    this.uniforms.uPixelScale.value = pixelScale;
  }

  /** Alivia a placa de vídeo: ficam só os pontos de luz. */
  hideDetailedBodies(): void {
    this.bodies.visible = false;
  }
}
