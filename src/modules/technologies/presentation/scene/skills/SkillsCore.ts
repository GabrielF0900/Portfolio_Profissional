import { FrontSide, Group, IcosahedronGeometry, Mesh, ShaderMaterial, type Points } from "three";
import { additiveMaterialOptions } from "@/shared/three/additive-material-options";
import { createLightDust } from "@/shared/three/station/light-dust";
import { createLightPlane, type LightPlane } from "@/shared/three/station/light-plane";
import type { StationContext } from "@/shared/three/station/station-context";
import { CORE_POSITION } from "../datacenter-layout";
import { createIndoorMetal } from "../indoor-metal";
import { createCoreRings, type CoreRing } from "./core-rings";
import { CoreSparks } from "./CoreSparks";
import coreAuraShape from "./shaders/core-aura.chunk.glsl";
import hotCenterShape from "./shaders/hot-center.chunk.glsl";
import plasmaShellFragment from "./shaders/plasma-shell.frag.glsl";
import plasmaShellVertex from "./shaders/plasma-shell.vert.glsl";
import spiralDustMotion from "./shaders/spiral-dust.chunk.glsl";

export interface SkillsCoreView {
  time: number;
  deltaSeconds: number;
  prefersReducedMotion: boolean;
  /** A câmera está na parada das habilidades. */
  isAtSkills: boolean;
  /** O núcleo aparece inteiro: nas habilidades ou no fundo do corredor, na chegada. */
  isAwake: boolean;
  /** De 0 a 1, cresce quando a câmera mergulha nele para sair do datacenter. */
  charge: number;
}

const BEATS_PER_SECOND = 0.62;
/** Brilho do núcleo enquanto um rack está em cena. */
const RESTING_OPACITY = 0.34;

const CHARGED_BEAT = { start: 0.55, growth: 0.5 };
const CHARGED_GROWTH = 0.38;

/** Batida dupla, como a de um coração. */
function getHeartbeat(time: number): number {
  const beat = (time * BEATS_PER_SECOND) % 1;
  const first = Math.exp(-beat * 6) * Math.min(1, beat * 18);
  const second = 0.55 * Math.exp(-(((beat - 0.24) * 11) ** 2));
  return first + second;
}

/** Núcleo vivo no fim do corredor: miolo quente, casca de plasma, anéis, faíscas e dados. */
export class SkillsCore {
  readonly object = new Group();
  private readonly opacity = { value: 1 };
  private readonly beat = { value: 0 };
  private readonly shell: Mesh;
  private readonly center: LightPlane;
  private readonly aura: LightPlane;
  private readonly spiral: Points;
  private readonly rings: readonly CoreRing[];
  private readonly sparks: CoreSparks;

  constructor(context: StationContext) {
    const { opacity } = this;
    const { uTime, uNoise } = context.uniforms;
    this.shell = new Mesh(
      new IcosahedronGeometry(0.42, context.isCompact ? 14 : 24),
      new ShaderMaterial({
        ...additiveMaterialOptions,
        side: FrontSide,
        uniforms: { uTime, uNoise, uOpacity: opacity, uBeat: this.beat },
        vertexShader: plasmaShellVertex,
        fragmentShader: plasmaShellFragment,
      }),
    );
    this.center = createLightPlane(context, {
      shape: hotCenterShape,
      color: [1, 0.78, 0.5],
      size: [1.5, 1.5],
      opacity,
      renderOrder: 2.4,
    });
    this.aura = createLightPlane(context, {
      shape: coreAuraShape,
      color: [0.24, 0.55, 1],
      size: [3.9, 3.9],
      opacity,
      renderOrder: 2,
    });
    this.aura.position.z = -0.1;
    this.spiral = createLightDust(context, {
      motion: spiralDustMotion,
      count: context.isCompact ? 180 : 460,
      color: [0.42, 0.8, 1],
      size: 5.4,
      opacity,
    });
    this.rings = createCoreRings(createIndoorMetal(context));
    this.sparks = new CoreSparks(context, opacity);
    this.object.position.copy(CORE_POSITION);
    this.object.add(
      this.shell,
      this.center,
      this.aura,
      this.spiral,
      this.sparks.object,
      ...this.rings.map(({ mesh }) => mesh),
    );
  }

  update(view: SkillsCoreView): void {
    const { time, deltaSeconds, prefersReducedMotion, isAtSkills, isAwake, charge } = view;
    const sway = prefersReducedMotion ? 0 : 1;
    const restingBeat = getHeartbeat(time) * sway * (isAwake ? 1 : 0.5);
    const beat = charge > 0 ? CHARGED_BEAT.start + CHARGED_BEAT.growth * charge : restingBeat;
    const tremor = Math.sin(time * 15) * 0.05;
    this.object.scale.setScalar(1 + (CHARGED_GROWTH + tremor) * charge);
    this.beat.value += (beat - this.beat.value) * (1 - Math.exp(-deltaSeconds * 16));
    this.center.material.uniforms.uPulse.value = this.beat.value;
    this.aura.material.uniforms.uPulse.value = this.beat.value;
    /* nas paradas dos racks ele se apaga um pouco, para não disputar atenção com o texto */
    this.opacity.value +=
      ((isAwake ? 1 : RESTING_OPACITY) - this.opacity.value) * (1 - Math.exp(-deltaSeconds * 1.5));
    this.shell.rotation.y = time * 0.12 * sway;
    this.rings.forEach(({ mesh, speed }, index) =>
      mesh.rotation.set(
        1.15 + Math.sin(time * 0.23 + index) * 0.35 * sway + index * 0.4,
        time * speed * sway,
        index * 1.1,
      ),
    );
    this.sparks.update(prefersReducedMotion ? 0 : deltaSeconds, isAtSkills);
  }
}
