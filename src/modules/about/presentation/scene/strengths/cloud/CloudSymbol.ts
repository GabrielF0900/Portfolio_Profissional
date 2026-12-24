import {
  Group,
  LineSegments,
  Mesh,
  PlaneGeometry,
  Points,
  ShaderMaterial,
  type BufferGeometry,
  type CanvasTexture,
  type Texture,
} from "three";
import { lerp, smoothStep } from "@/shared/math/interpolation";
import { createSeededRandom } from "@/shared/math/seeded-random";
import { createGeometry } from "@/shared/three/create-geometry";
import { disableFrustumCulling } from "@/shared/three/disable-frustum-culling";
import { cloudFocusesData } from "../../../../infrastructure/cloud-focuses-data";
import lightDotFragment from "../shaders/light-dot.frag.glsl";
import type { StrengthSymbol, SymbolFrame, SymbolOptions } from "../StrengthSymbol";
import { symbolGlowOptions, symbolPanelOptions } from "../symbol-material-options";
import { paintFocusCard } from "./paint-focus-card";
import cloudPuffsFragment from "./shaders/cloud-puffs.frag.glsl";
import cloudPuffsVertex from "./shaders/cloud-puffs.vert.glsl";
import focusCardFragment from "./shaders/focus-card.frag.glsl";
import focusCardVertex from "./shaders/focus-card.vert.glsl";
import lightThreadsFragment from "./shaders/light-threads.frag.glsl";
import lightThreadsVertex from "./shaders/light-threads.vert.glsl";
import threadSparksVertex from "./shaders/thread-sparks.vert.glsl";

/** Volumes que formam o contorno da nuvem: centro e raio. */
const LOBES = [
  { x: -0.92, y: -0.18, z: 0, radius: 0.24 },
  { x: -0.56, y: 0.02, z: 0.05, radius: 0.34 },
  { x: -0.12, y: 0.24, z: 0, radius: 0.44 },
  { x: 0.34, y: 0.1, z: 0.06, radius: 0.36 },
  { x: 0.74, y: -0.08, z: 0, radius: 0.28 },
  { x: 1, y: -0.24, z: 0, radius: 0.18 },
  { x: -0.3, y: -0.1, z: 0.16, radius: 0.34 },
  { x: 0.12, y: -0.12, z: 0.18, radius: 0.36 },
  { x: 0.5, y: -0.18, z: 0.1, radius: 0.28 },
  { x: -0.7, y: -0.2, z: 0.08, radius: 0.26 },
] as const;
const FLAT_BASE = -0.4;
const CARD_POSITIONS = [-0.8, 0, 0.8] as const;
const THREAD_STEPS = 24;

function createPuffsGeometry(count: number): BufferGeometry {
  const random = createSeededRandom(77);
  const puffs = Array.from({ length: count }, (_, i) => {
    const lobe = LOBES[i % LOBES.length];
    const angle = random() * 2 * Math.PI;
    const height = random() * 2 - 1;
    const ring = Math.sqrt(1 - height * height);
    const distance = lobe.radius * Math.pow(random(), 0.26);
    const x = lobe.x + Math.cos(angle) * ring * distance;
    const y = lobe.y + Math.sin(angle) * ring * distance * 0.92;
    const z = lobe.z + height * distance * 0.7;
    return {
      lobe,
      x,
      y: y < FLAT_BASE ? FLAT_BASE + random() * 0.05 : y,
      z,
      seed: random(),
      size: 0.15 + 0.11 * random(),
    };
  }).sort((a, b) => a.z - b.z);

  return createGeometry({
    position: [puffs.flatMap(({ x, y, z }) => [x, y, z]), 3],
    aNormal: [
      puffs.flatMap(({ x, y, z, lobe }) => [
        (x - lobe.x) / lobe.radius,
        (y - lobe.y) / lobe.radius,
        (z - lobe.z) / lobe.radius,
      ]),
      3,
    ],
    aVariation: [puffs.flatMap(({ seed, size }) => [seed, size]), 2],
  });
}

/** Fios de luz da nuvem até cada cartão. */
function createThreadsGeometry(): BufferGeometry {
  const positions: number[] = [];
  const threads: number[] = [];
  CARD_POSITIONS.forEach((cardX, card) => {
    for (let step = 0; step < THREAD_STEPS; step++) {
      for (const progress of [step / THREAD_STEPS, (step + 1) / THREAD_STEPS]) {
        positions.push(
          lerp(cardX * 0.55, cardX, smoothStep(progress)),
          lerp(-0.17, -0.545, progress),
          lerp(0.2, 0.25, progress),
        );
        threads.push(progress, card);
      }
    }
  });
  return createGeometry({ position: [positions, 3], aThread: [threads, 2] });
}

/** Visão Cloud-First: uma nuvem com relâmpagos de dados que sustenta os três focos. */
export class CloudSymbol implements StrengthSymbol {
  readonly object = new Group();
  readonly scale = 12.8;
  private readonly uniforms;
  private readonly cards: Mesh<PlaneGeometry, ShaderMaterial>[];
  private readonly cardTextures = new Map<boolean, CanvasTexture[]>();
  private readonly fontFamily: string;
  private isNarrow: boolean | null = null;

  constructor({ time, pixelScale, isCompact, fontFamily }: SymbolOptions, puffTexture: Texture) {
    this.fontFamily = fontFamily;
    this.uniforms = {
      uTime: time,
      uPixelScale: pixelScale,
      uFormation: { value: 0 },
      uPuffMap: { value: puffTexture },
    };
    this.cards = cloudFocusesData.map((_, i) => this.createCard(i));
    this.object.add(
      this.createPuffs(isCompact ? 150 : 200),
      this.createThreads(),
      this.createThreadSparks(),
      ...this.cards,
    );
    disableFrustumCulling(this.object);
  }

  update({ viewport, formation }: SymbolFrame): void {
    this.uniforms.uFormation.value = formation;
    if (viewport.isNarrow !== this.isNarrow) this.showCards(viewport.isNarrow);
  }

  private showCards(isNarrow: boolean): void {
    this.isNarrow = isNarrow;
    const textures =
      this.cardTextures.get(isNarrow) ??
      cloudFocusesData.map((focus) => paintFocusCard(focus, isNarrow, this.fontFamily));
    this.cardTextures.set(isNarrow, textures);
    this.cards.forEach((card, i) => {
      card.material.uniforms.uCardMap.value = textures[i];
    });
  }

  private createPuffs(count: number): Points {
    const puffs = new Points(
      createPuffsGeometry(count),
      new ShaderMaterial({
        uniforms: this.uniforms,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        vertexShader: cloudPuffsVertex,
        fragmentShader: cloudPuffsFragment,
      }),
    );
    puffs.renderOrder = 3;
    return puffs;
  }

  private createThreads(): LineSegments {
    const threads = new LineSegments(
      createThreadsGeometry(),
      new ShaderMaterial({
        ...symbolGlowOptions,
        uniforms: this.uniforms,
        vertexShader: lightThreadsVertex,
        fragmentShader: lightThreadsFragment,
      }),
    );
    threads.renderOrder = 4;
    return threads;
  }

  private createThreadSparks(): Points {
    const sparks = new Points(
      createGeometry({
        position: [CARD_POSITIONS.flatMap(() => [0, 0, 0]), 3],
        aCardIndex: [CARD_POSITIONS.map((_, i) => i), 1],
      }),
      new ShaderMaterial({
        ...symbolGlowOptions,
        uniforms: this.uniforms,
        vertexShader: threadSparksVertex,
        fragmentShader: lightDotFragment,
      }),
    );
    sparks.renderOrder = 5;
    return sparks;
  }

  private createCard(index: number): Mesh<PlaneGeometry, ShaderMaterial> {
    const card = new Mesh(
      new PlaneGeometry(0.76, 0.5),
      new ShaderMaterial({
        ...symbolPanelOptions,
        uniforms: { ...this.uniforms, uCardMap: { value: null }, uCardIndex: { value: index } },
        vertexShader: focusCardVertex,
        fragmentShader: focusCardFragment,
      }),
    );
    card.position.set(CARD_POSITIONS[index], -0.795, 0.25);
    card.renderOrder = 6;
    return card;
  }
}
