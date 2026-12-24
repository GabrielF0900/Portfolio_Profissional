import type { BufferGeometry } from "three";
import type { RandomSource } from "@/shared/math/seeded-random";
import { createGeometry } from "@/shared/three/create-geometry";

const FIBER_STEPS = 9;
const EYELID_STEPS = 110;
const RETICLE_ARC_STEPS = 200;

/** Pontos de uma linha quebrada em segmentos: cada passo tem começo e fim. */
function forEachSegmentPoint(steps: number, visit: (progress: number) => void): void {
  for (let step = 0; step < steps; step++) {
    visit(step / steps);
    visit((step + 1) / steps);
  }
}

/** Cada ponto guarda ângulo e distância do centro; o shader faz a íris seguir o olhar. */
export function createIrisGeometry(fiberCount: number, random: RandomSource): BufferGeometry {
  const positions: number[] = [];
  const fibers: number[] = [];
  for (let fiber = 0; fiber < fiberCount; fiber++) {
    const angle = (fiber / fiberCount) * 2 * Math.PI + random() * 0.01;
    const seed = random();
    const bend = (random() - 0.5) * 0.2;
    const length = 0.72 + random() * 0.28;
    forEachSegmentPoint(FIBER_STEPS, (progress) => {
      const wave = Math.sin(progress * 7 + seed * 20) * 0.012;
      positions.push(angle + bend * progress * progress + wave, progress * length, 0);
      fibers.push(seed, progress);
    });
  }
  return createGeometry({ position: [positions, 3], aFiber: [fibers, 2] });
}

export function createEyelidsGeometry(strandCount: number, random: RandomSource): BufferGeometry {
  const positions: number[] = [];
  const strands: number[] = [];
  for (const side of [1, -1]) {
    for (let strand = 0; strand < strandCount; strand++) {
      forEachSegmentPoint(EYELID_STEPS, (progress) => {
        positions.push(progress * 2 - 1, strand / (strandCount - 1), side);
        strands.push(progress, random());
      });
    }
  }
  return createGeometry({ position: [positions, 3], aStrand: [strands, 2] });
}

/** Anel graduado da mira, com um arco interno interrompido. */
export function createReticleGeometry(
  radius: number,
  markCount: number,
  markLength: number,
): BufferGeometry {
  const positions: number[] = [];
  const pushPoint = (angle: number, distance: number) =>
    positions.push(Math.cos(angle) * distance, Math.sin(angle) * distance, 0);

  for (let mark = 0; mark < markCount; mark++) {
    const angle = (mark / markCount) * 2 * Math.PI;
    pushPoint(angle, radius);
    pushPoint(angle, radius + (mark % 6 ? markLength * 0.45 : markLength));
  }
  for (let step = 0; step < RETICLE_ARC_STEPS; step++) {
    if (step % 50 > 36) continue;
    pushPoint((step / RETICLE_ARC_STEPS) * 2 * Math.PI, radius - 0.03);
    pushPoint(((step + 1) / RETICLE_ARC_STEPS) * 2 * Math.PI, radius - 0.03);
  }
  return createGeometry({ position: [positions, 3] });
}

export function createFindingsGeometry(count: number, random: RandomSource): BufferGeometry {
  const positions: number[] = [];
  const randoms: number[] = [];
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * 2 * Math.PI + random() * 0.3;
    const distance = 0.8 + random() * 0.42;
    positions.push(Math.cos(angle) * distance * 1.12, Math.sin(angle) * distance * 0.82, 0.1);
    randoms.push(random());
  }
  return createGeometry({ position: [positions, 3], aRandom: [randoms, 1] });
}

export function createDustGeometry(count: number, random: RandomSource): BufferGeometry {
  const positions: number[] = [];
  const randoms: number[] = [];
  for (let i = 0; i < count; i++) {
    const angle = random() * 2 * Math.PI;
    const distance = 0.55 + Math.pow(random(), 0.6);
    positions.push(
      Math.cos(angle) * distance * 1.25,
      Math.sin(angle) * distance * 0.85,
      (random() - 0.5) * 0.6,
    );
    randoms.push(random());
  }
  return createGeometry({ position: [positions, 3], aRandom: [randoms, 1] });
}
