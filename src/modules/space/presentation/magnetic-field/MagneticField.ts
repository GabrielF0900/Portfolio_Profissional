import { Group, MathUtils, Mesh, Points, ShaderMaterial, Vector2, Vector3 } from "three";
import { clamp, smoothStep } from "@/shared/math/interpolation";
import { additiveMaterialOptions } from "@/shared/three/additive-material-options";
import { disableFrustumCulling } from "@/shared/three/disable-frustum-culling";
import type { FrameContext } from "@/shared/three/frame-context";
import type { Sun } from "../moon-and-sun/Sun";
import type { SpaceUniforms } from "../space-uniforms";
import {
  createFieldLinesGeometry,
  createPlasmaGeometry,
  createShieldGeometry,
} from "./create-field-geometries";
import linesFragment from "./shaders/field-lines.frag.glsl";
import linesVertex from "./shaders/field-lines.vert.glsl";
import plasmaFragment from "./shaders/plasma.frag.glsl";
import plasmaVertex from "./shaders/plasma.vert.glsl";
import shieldFragment from "./shaders/shield.frag.glsl";
import shieldVertex from "./shaders/shield.vert.glsl";

/** Distância do planeta até a frente do escudo, em raios da Terra. */
const NOSE_DISTANCE = 1.42;
const SHIELD_CURVATURE = 2.15;
const PLASMA_SPEED = 0.6;
const ERUPTION_SECONDS = 11.5;
const ERUPTION_COOLDOWN = 7;
const FIRST_ERUPTION_DELAY = 5;
const ERUPTION_INTERVAL = 22;
const NO_ERUPTION = -1;

/** Campo magnético da Terra, que desvia o plasma do Sol e acende as auroras. */
export class MagneticField {
  readonly object = new Group();
  onEruption: () => void = () => {};
  private readonly uniforms;
  private readonly space: SpaceUniforms;
  private readonly sunDirectionOnScreen = new Vector2(1, 0);
  private readonly projected = new Vector3();
  private presence = 0;
  private eruptionTime = NO_ERUPTION;
  private secondsUntilEruption = FIRST_ERUPTION_DELAY;

  constructor(space: SpaceUniforms, isCompact: boolean) {
    this.space = space;
    this.uniforms = {
      uTime: space.uTime,
      uNoise: space.uNoise,
      uSunAxis: { value: new Vector3(1, 0, 0) },
      uFieldAxis: { value: new Vector3(0, 1, 0) },
      uViewAxis: { value: new Vector3(0, 0, 1) },
      uOpacity: { value: 0 },
      uImpact: { value: 0 },
      uAspect: { value: 1.6 },
      uPixelScale: { value: 1 },
      uViewportHeight: { value: 720 },
      uSunDistance: { value: 2.6 },
      uSunRadius: { value: 0.12 },
      uEruptionTime: { value: NO_ERUPTION },
    };

    const createMaterial = (vertexShader: string, fragmentShader: string) =>
      new ShaderMaterial({
        ...additiveMaterialOptions,
        uniforms: this.uniforms,
        defines: {
          NOSE_DISTANCE: NOSE_DISTANCE.toFixed(2),
          SHIELD_CURVATURE: SHIELD_CURVATURE.toFixed(2),
        },
        vertexShader,
        fragmentShader,
      });
    const lines = new Mesh(
      createFieldLinesGeometry(isCompact),
      createMaterial(linesVertex, linesFragment),
    );
    const shield = new Mesh(
      createShieldGeometry(isCompact),
      createMaterial(shieldVertex, shieldFragment),
    );
    const plasma = new Points(
      createPlasmaGeometry(isCompact),
      createMaterial(plasmaVertex, plasmaFragment),
    );
    lines.renderOrder = 4;
    shield.renderOrder = 4.1;
    plasma.renderOrder = 4.2;
    this.object.add(lines, shield, plasma);
    this.object.visible = false;
    disableFrustumCulling(this.object);
  }

  get isEstablished(): boolean {
    return this.presence > 0.6;
  }

  get isErupting(): boolean {
    return this.eruptionTime >= 0 && this.eruptionTime < 4.6;
  }

  erupt(): void {
    if (this.eruptionTime >= 0 && this.eruptionTime <= ERUPTION_COOLDOWN) return;
    this.eruptionTime = 0;
    this.secondsUntilEruption = ERUPTION_INTERVAL;
    this.onEruption();
  }

  update(frame: FrameContext, sun: Sun, isActive: boolean): void {
    const { deltaSeconds, prefersReducedMotion } = frame;
    const appearSpeed = prefersReducedMotion ? 3 : 0.45;
    const disappearSpeed = prefersReducedMotion ? 6 : 1.6;
    this.presence = clamp(
      this.presence + deltaSeconds * (isActive ? appearSpeed : -disappearSpeed),
    );
    this.object.visible = this.presence > 0.004;
    if (!this.object.visible) {
      this.reset(sun);
      return;
    }

    if (isActive && !prefersReducedMotion) this.scheduleEruptions(deltaSeconds);
    this.advanceEruption(deltaSeconds);
    this.alignWithSun(frame, sun);
    this.applyImpact(sun);
  }

  /** Converte um ponto do campo, medido nos eixos do Sol e dos polos, para a tela. */
  projectToScreen(
    camera: FrameContext["camera"],
    alongSun: number,
    alongPoles: number,
  ): { x: number; y: number } {
    const { x, y } = this.projected
      .copy(this.uniforms.uSunAxis.value)
      .multiplyScalar(alongSun)
      .addScaledVector(this.uniforms.uFieldAxis.value, alongPoles)
      .project(camera);
    return { x, y };
  }

  private reset(sun: Sun): void {
    this.eruptionTime = NO_ERUPTION;
    this.secondsUntilEruption = FIRST_ERUPTION_DELAY;
    this.space.uAuroraBoost.value = 0;
    sun.setFlare(0, this.sunDirectionOnScreen);
  }

  private scheduleEruptions(deltaSeconds: number): void {
    this.secondsUntilEruption -= deltaSeconds;
    if (this.secondsUntilEruption < 0) this.erupt();
  }

  private advanceEruption(deltaSeconds: number): void {
    if (this.eruptionTime < 0) return;
    this.eruptionTime += deltaSeconds;
    if (this.eruptionTime > ERUPTION_SECONDS) this.eruptionTime = NO_ERUPTION;
  }

  /** O campo é montado no plano da tela, com um eixo apontado para o Sol desenhado no céu. */
  private alignWithSun({ camera, viewport, pixelScale }: FrameContext, sun: Sun): void {
    const { uniforms } = this;
    const planet = this.projected.set(0, 0, 0).project(camera);
    const x = (sun.screenPosition.x - planet.x) * viewport.aspect;
    const y = sun.screenPosition.y - planet.y;
    const distanceOnScreen = Math.hypot(x, y) || 1;
    this.sunDirectionOnScreen.set(x / distanceOnScreen, y / distanceOnScreen);

    const [rightX, rightY, rightZ, , upX, upY, upZ, , backX, backY, backZ] =
      camera.matrixWorld.elements;
    const { x: dirX, y: dirY } = this.sunDirectionOnScreen;
    uniforms.uSunAxis.value.set(
      rightX * dirX + upX * dirY,
      rightY * dirX + upY * dirY,
      rightZ * dirX + upZ * dirY,
    );
    uniforms.uViewAxis.value.set(backX, backY, backZ);
    /* quase o eixo dos polos, sem ficar de frente para o Sol */
    const inclination = dirY > 0.5 ? 0.55 : 0.12;
    uniforms.uFieldAxis.value
      .set(0, 1, 0)
      .addScaledVector(uniforms.uSunAxis.value, -inclination * dirY)
      .normalize();

    const screenToWorld =
      Math.tan(MathUtils.degToRad(camera.fov / 2)) * camera.position.length();
    uniforms.uSunDistance.value = distanceOnScreen * screenToWorld;
    uniforms.uSunRadius.value = sun.radius * screenToWorld * 0.8;
    uniforms.uAspect.value = viewport.aspect;
    uniforms.uViewportHeight.value = viewport.height;
    uniforms.uPixelScale.value = pixelScale * 1.25;
  }

  private applyImpact(sun: Sun): void {
    const { uniforms, eruptionTime } = this;
    const travelSeconds = (uniforms.uSunDistance.value - NOSE_DISTANCE) / PLASMA_SPEED;
    const secondsSinceImpact = eruptionTime < 0 ? -9 : eruptionTime - travelSeconds;
    const impact =
      smoothStep((secondsSinceImpact + 0.2) / 1.1) *
      (1 - smoothStep((secondsSinceImpact - 3.6) / 2.6));
    const flare =
      eruptionTime < 0
        ? 0
        : smoothStep(eruptionTime / 0.35) * (1 - smoothStep((eruptionTime - 2.2) / 2.4));

    uniforms.uEruptionTime.value = eruptionTime;
    uniforms.uOpacity.value = smoothStep(this.presence);
    uniforms.uImpact.value = impact;
    this.space.uAuroraBoost.value = impact;
    sun.setFlare(flare, this.sunDirectionOnScreen.clone().negate());
  }
}
