import { BufferAttribute, BufferGeometry, Float32BufferAttribute } from "three";
import { createParkMillerRandom } from "@/shared/math/seeded-random";
import { appendRibbonIndices } from "@/shared/three/ribbon-indices";

/** Distância de cada camada de linhas, em raios da Terra. */
const FIELD_LINE_SHELLS = [1.32, 1.62, 1.98];
const SHIELD_RINGS = 26;
const SHIELD_RADIUS = 2.15;

export function createFieldLinesGeometry(isCompact: boolean): BufferGeometry {
  const steps = isCompact ? 40 : 56;
  const linesPerShell = isCompact ? 8 : 10;
  const positions: number[] = [];
  const shapes: number[] = [];
  const indices: number[] = [];

  FIELD_LINE_SHELLS.forEach((shellRadius, shell) => {
    for (let line = 0; line < linesPerShell; line++) {
      const longitude = ((line + (shell % 2) * 0.5) / linesPerShell) * 2 * Math.PI;
      const pulsePhase = (line * 0.37 + shell * 0.21) % 1;
      appendRibbonIndices(indices, positions.length / 3, steps);
      for (let step = 0; step <= steps; step++) {
        for (const side of [-1, 1]) {
          positions.push(step / steps, side, pulsePhase);
          shapes.push(shellRadius, longitude);
        }
      }
    }
  });

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("aLineShape", new Float32BufferAttribute(shapes, 2));
  geometry.setIndex(indices);
  return geometry;
}

export function createShieldGeometry(isCompact: boolean): BufferGeometry {
  const segments = isCompact ? 48 : 72;
  const positions: number[] = [];
  const indices: number[] = [];

  for (let ring = 0; ring <= SHIELD_RINGS; ring++) {
    for (let segment = 0; segment <= segments; segment++) {
      positions.push(
        (ring / SHIELD_RINGS) * SHIELD_RADIUS,
        (segment / segments) * 2 * Math.PI,
        0,
      );
    }
  }
  for (let ring = 0; ring < SHIELD_RINGS; ring++) {
    for (let segment = 0; segment < segments; segment++) {
      const corner = ring * (segments + 1) + segment;
      const nextRing = corner + segments + 1;
      indices.push(corner, corner + 1, nextRing, corner + 1, nextRing + 1, nextRing);
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  return geometry;
}

export function createPlasmaGeometry(isCompact: boolean): BufferGeometry {
  const count = isCompact ? 1500 : 3200;
  const random = createParkMillerRandom(17);
  const randoms = new Float32Array(count * 4);
  const traits = new Float32Array(count * 4);

  for (let i = 0; i < count; i++) {
    const belongsToSolarWind = i % 6 === 0;
    randoms.set([Math.sqrt(random()), random() * 2 * Math.PI, random(), random()], i * 4);
    const delay = random();
    const fallsThroughPole = random() < 0.1;
    traits.set([delay, Number(belongsToSolarWind), Number(fallsThroughPole), random()], i * 4);
  }

  const geometry = new BufferGeometry();
  /* o shader calcula a posição; o Three.js só precisa saber a quantidade */
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(count * 3), 3));
  geometry.setAttribute("aRandom", new BufferAttribute(randoms, 4));
  geometry.setAttribute("aTraits", new BufferAttribute(traits, 4));
  return geometry;
}
