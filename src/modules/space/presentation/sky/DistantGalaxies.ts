import {
  AdditiveBlending,
  BufferGeometry,
  Float32BufferAttribute,
  Points,
  ShaderMaterial,
  Vector3,
} from "three";
import { createSeededRandom, type RandomSource } from "@/shared/math/seeded-random";
import type { SpaceUniforms } from "../space-uniforms";
import galaxiesFragment from "./shaders/distant-galaxies.frag.glsl";
import galaxiesVertex from "./shaders/distant-galaxies.vert.glsl";
import type { SkyUniforms } from "./sky-uniforms";

const SKY_RADIUS = 50;
const COLORS = [
  [1, 0.8, 0.58],
  [0.62, 0.78, 1],
  [0.8, 0.72, 1],
  [1, 0.66, 0.5],
] as const;

/** Espécie de cada ponto, como o shader a lê. */
const Kind = { Spiral: 0, Elliptical: 1, BrightStar: 2 } as const;

function pickDirection(random: RandomSource): Vector3 {
  const direction = new Vector3();
  do {
    direction.set(random() * 2 - 1, random() * 2 - 1, random() * 2 - 1);
  } while (direction.length() > 1 || direction.lengthSq() < 0.01);
  return direction.normalize();
}

function coversAndromeda(direction: Vector3): boolean {
  return direction.z < -0.955;
}

function createGalaxiesGeometry(count: number): BufferGeometry {
  const random = createSeededRandom(71);
  const positions: number[] = [];
  const shapes: number[] = [];
  const colors: number[] = [];

  for (let i = 0; i < count; ) {
    const direction = pickDirection(random);
    if (coversAndromeda(direction)) continue;

    const isStar = i % 3 === 2;
    const size = isStar ? 14 + random() * 22 : 13 + Math.pow(random(), 2.4) * 50;
    const roll = random() * 6.28;
    const flattening = 0.22 + random() * 0.78;
    const galaxyKind = isStar
      ? Kind.BrightStar
      : random() < 0.3
        ? Kind.Elliptical
        : Kind.Spiral;

    positions.push(...direction.multiplyScalar(SKY_RADIUS).toArray());
    shapes.push(size, roll, flattening, galaxyKind);
    colors.push(...COLORS[Math.floor(random() * COLORS.length)]);
    i++;
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("aGalaxyShape", new Float32BufferAttribute(shapes, 4));
  geometry.setAttribute("aColor", new Float32BufferAttribute(colors, 3));
  return geometry;
}

/** Galáxias pequenas e estrelas de brilho forte: um ponto cada, desenhado no fragmento. */
export class DistantGalaxies {
  readonly object: Points<BufferGeometry, ShaderMaterial>;

  constructor(uniforms: SpaceUniforms, sky: SkyUniforms, isCompact: boolean) {
    this.object = new Points(
      createGalaxiesGeometry(isCompact ? 70 : 120),
      new ShaderMaterial({
        uniforms: { ...sky, uTime: uniforms.uTime, uPixelScale: { value: 1 } },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        vertexShader: galaxiesVertex,
        fragmentShader: galaxiesFragment,
      }),
    );
    this.object.frustumCulled = false;
    this.object.renderOrder = -3;
  }

  set pixelScale(value: number) {
    this.object.material.uniforms.uPixelScale.value = value;
  }
}
