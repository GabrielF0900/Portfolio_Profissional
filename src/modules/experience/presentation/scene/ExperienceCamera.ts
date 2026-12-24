import { Matrix4, Quaternion, Vector3 } from "three";
import { clamp, lerp, smootherStep } from "@/shared/math/interpolation";
import type { Viewport } from "@/shared/three/frame-context";
import type { SectionCameraView } from "@/shared/three/section-camera-view";
import { stationAxes, toWorldPosition } from "./route-layout";

interface Framing {
  position: Vector3;
  quaternion: Quaternion;
  offset: { x: number; y: number };
  sky: { x: number; y: number };
}

interface CameraFrame {
  deltaSeconds: number;
  viewport: Viewport;
  /** Posição do ponteiro, de -1 a 1. */
  pointer: { x: number; y: number };
}

/** Longitude do Sol em cada parada: visão geral e as quatro estações. */
const SUN_LONGITUDES = [50, 48, 46, 42, 38];
/** Abaixo desta proporção de tela, a visão geral recua para a rota caber. */
const OVERVIEW_ASPECT = 1.86;
/** Altura extra no meio de cada voo, para a câmera passar por cima da rota. */
const FLIGHT_ARC = 0.012;
const SUN_SPEED = 0.6;

function createFraming(): Framing {
  return {
    position: new Vector3(0, 0, 2),
    quaternion: new Quaternion(),
    offset: { x: 0, y: 0 },
    sky: { x: 0, y: 0.7 },
  };
}

function copyFraming(target: Framing, source: Framing): void {
  target.position.copy(source.position);
  target.quaternion.copy(source.quaternion);
  Object.assign(target.offset, source.offset);
  Object.assign(target.sky, source.sky);
}

/** Câmera da Experiência: voa de estação em estação, sempre com o planeta embaixo. */
export class ExperienceCamera implements SectionCameraView {
  private readonly current = createFraming();
  private readonly target = createFraming();
  private readonly flightStart = createFraming();
  private stopIndex = 0;
  private previousStopIndex = 0;
  private flightProgress = 1;
  private flightSeconds = 1;
  private linearPresence = 0;
  private presenceSeconds = 1;
  private isPresent = false;
  private currentSunLongitude = SUN_LONGITUDES[0];
  private readonly lookMatrix = new Matrix4();
  private readonly axisX = new Vector3();
  private readonly axisY = new Vector3();
  private readonly axisZ = new Vector3();

  get position(): Vector3 {
    return this.current.position;
  }

  get quaternion(): Quaternion {
    return this.current.quaternion;
  }

  get offset(): Framing["offset"] {
    return this.current.offset;
  }

  get sky(): Framing["sky"] {
    return this.current.sky;
  }

  get sunLongitude(): number {
    return this.currentSunLongitude;
  }

  get presence(): number {
    return smootherStep(this.linearPresence);
  }

  /** Presença sem suavização, que cresce no mesmo ritmo do começo ao fim. */
  get rawPresence(): number {
    return this.linearPresence;
  }

  get flightCompletion(): number {
    return this.flightProgress;
  }

  appear(stopIndex: number, seconds: number): void {
    this.isPresent = true;
    this.presenceSeconds = seconds;
    if (this.linearPresence > 0) {
      this.flyTo(stopIndex, seconds);
      return;
    }
    this.stopIndex = stopIndex;
    this.previousStopIndex = stopIndex;
    this.flightProgress = 1;
    this.currentSunLongitude = SUN_LONGITUDES[stopIndex];
  }

  disappear(seconds: number): void {
    this.isPresent = false;
    this.presenceSeconds = seconds;
  }

  flyTo(stopIndex: number, seconds: number): void {
    copyFraming(this.flightStart, this.current);
    this.previousStopIndex = this.stopIndex;
    this.stopIndex = stopIndex;
    this.flightProgress = 0;
    this.flightSeconds = seconds;
  }

  update({ deltaSeconds, viewport, pointer }: CameraFrame): void {
    const presenceStep = (this.isPresent ? 1 : -1) * (deltaSeconds / this.presenceSeconds);
    this.linearPresence = clamp(this.linearPresence + presenceStep);
    this.currentSunLongitude +=
      (SUN_LONGITUDES[this.stopIndex] - this.currentSunLongitude) *
      (1 - Math.exp(-deltaSeconds * SUN_SPEED));

    this.aim(viewport, pointer);
    if (this.flightProgress < 1) this.advanceFlight(deltaSeconds);
    else copyFraming(this.current, this.target);
  }

  private aim({ isNarrow, aspect }: Viewport, pointer: { x: number; y: number }): void {
    const { target, stopIndex, axisX, axisY, axisZ } = this;
    const isOverview = stopIndex === 0;
    /* a visão geral olha a rota a partir da segunda estação */
    const stationIndex = isOverview ? 1 : stopIndex - 1;
    stationAxes[stationIndex].extractBasis(axisX, axisY, axisZ);

    const widening = isNarrow ? 1 : Math.max(1, OVERVIEW_ASPECT / aspect);
    const overviewLookAt = isNarrow ? { x: 0.6, y: -1.6 } : { x: 0.75, y: -0.9 };
    const lookAt = isOverview
      ? toWorldPosition(stationIndex, overviewLookAt.x, overviewLookAt.y, 0)
      : toWorldPosition(stationIndex, 0, 0.02, 0);
    const distance = isOverview
      ? { forward: isNarrow ? 2.3 : 0.95 * widening, up: isNarrow ? 0.95 : 0.38 * widening }
      : { forward: isNarrow ? 0.52 : 0.262, up: isNarrow ? 0.115 : 0.056 };

    target.position
      .copy(lookAt)
      .addScaledVector(axisZ, distance.forward)
      .addScaledVector(axisY, distance.up + pointer.y * 0.006)
      .addScaledVector(axisX, (isOverview ? -0.05 : 0) + pointer.x * 0.01);
    this.lookMatrix.lookAt(target.position, lookAt, target.position.clone().normalize());
    target.quaternion.setFromRotationMatrix(this.lookMatrix);
    target.offset.x = isNarrow ? 0 : isOverview ? 0.43 : 0.4;
    target.offset.y = isNarrow ? 0.4 : 0.05;
    target.sky.x = isNarrow ? 0.1 : -0.22 - 0.07 * stopIndex;
    target.sky.y = isNarrow ? 0.8 : 0.7;
  }

  private advanceFlight(deltaSeconds: number): void {
    const { current, flightStart, target } = this;
    this.flightProgress = Math.min(1, this.flightProgress + deltaSeconds / this.flightSeconds);
    const progress = smootherStep(this.flightProgress);
    const stopsCrossed = Math.min(2, Math.abs(this.stopIndex - this.previousStopIndex));
    const radius =
      lerp(flightStart.position.length(), target.position.length(), progress) +
      Math.sin(Math.PI * progress) * FLIGHT_ARC * stopsCrossed;

    current.position
      .lerpVectors(flightStart.position, target.position, progress)
      .normalize()
      .multiplyScalar(radius);
    current.quaternion.slerpQuaternions(flightStart.quaternion, target.quaternion, progress);
    for (const axis of ["x", "y"] as const) {
      current.offset[axis] = lerp(flightStart.offset[axis], target.offset[axis], progress);
      current.sky[axis] = lerp(flightStart.sky[axis], target.sky[axis], progress);
    }
  }
}
