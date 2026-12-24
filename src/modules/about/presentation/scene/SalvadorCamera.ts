import { MathUtils, Matrix3, Matrix4, PerspectiveCamera } from "three";
import { lerp, smootherStep } from "@/shared/math/interpolation";
import type { FrameContext } from "@/shared/three/frame-context";
import type { AboutStop } from "../../domain/about-stop";
import { toCompassDirection } from "./compass-direction";
import {
  aboveTheClouds,
  salvadorCameraPoses,
  type SalvadorCameraPose,
} from "./salvador-camera-poses-data";

const WIDE_FIELD_OF_VIEW = 36;
const WIDE_SHIFT = 0.38;
const CLIMB_HEIGHT = 300;
const CLIMB_ADVANCE = 90;
const CLIMB_ELEVATION = 34;

type PoseKey = keyof SalvadorCameraPose;
type Velocity = Partial<Record<PoseKey, number>>;
type Flight = "between-stops" | "arrival" | "departure";

const poseKeys = Object.keys(aboveTheClouds) as PoseKey[];
/** Movimentos que mantêm o embalo quando um voo interrompe outro. */
const momentumKeys: readonly PoseKey[] = ["x", "y", "z", "heading", "elevation"];

/** Curva que parte com a velocidade do voo anterior e termina parada (Hermite de grau 5). */
function carryMomentum(progress: number): number {
  return progress - 6 * progress ** 3 + 8 * progress ** 4 - 3 * progress ** 5;
}

/** Câmera que desce até o mar, gira entre as paradas e sobe de volta. */
export class SalvadorCamera {
  readonly camera = new PerspectiveCamera(WIDE_FIELD_OF_VIEW, 1.6, 0.1, 2600);
  readonly skyRotation = new Matrix3();
  private pose: SalvadorCameraPose = { ...aboveTheClouds };
  private flightStart = this.pose;
  private flightEnd = this.pose;
  private flight: Flight = "arrival";
  private flightProgress = 1;
  private flightDuration = 1;
  private velocity: Velocity = {};
  private startVelocity: Velocity = {};
  private readonly skyMatrix = new Matrix4();
  /** Inclinação que deixa a parte mais bonita do céu acima do mar. */
  private readonly skyTilt = new Matrix4()
    .makeRotationY(MathUtils.degToRad(-3))
    .multiply(new Matrix4().makeRotationX(MathUtils.degToRad(17)));

  get flightCompletion(): number {
    return this.flightProgress;
  }

  get isDeparting(): boolean {
    return this.flight === "departure";
  }

  get currentPose(): Readonly<SalvadorCameraPose> {
    return this.pose;
  }

  /** Sem `isFalling`, a chegada é quase um corte, para quem prefere menos movimento. */
  enter(stop: AboutStop, seconds: number, isFalling: boolean): void {
    this.pose = { ...aboveTheClouds };
    this.velocity = isFalling ? { y: -15, z: -14 } : {};
    this.startFlight("arrival", salvadorCameraPoses[stop], seconds);
  }

  flyTo(stop: AboutStop, seconds: number): void {
    this.startFlight("between-stops", salvadorCameraPoses[stop], seconds);
  }

  /** Sobe da água até acima das nuvens, olhando para o céu. */
  depart(seconds: number): void {
    const { pose } = this;
    const advance = toCompassDirection(pose.heading, 0, CLIMB_ADVANCE);
    const destination: SalvadorCameraPose = {
      ...pose,
      x: pose.x + advance.x,
      y: pose.y + CLIMB_HEIGHT,
      z: pose.z + advance.z,
      elevation: CLIMB_ELEVATION,
    };
    this.startFlight("departure", destination, seconds);
  }

  update(frame: FrameContext, time: number, pointer: { x: number; y: number }): void {
    if (this.flightProgress < 1) this.advanceFlight(frame.deltaSeconds);
    this.placeCamera(frame, time, pointer);
    this.skyMatrix.extractRotation(this.camera.matrixWorldInverse).multiply(this.skyTilt);
    this.skyRotation.setFromMatrix4(this.skyMatrix);
  }

  private startFlight(flight: Flight, destination: SalvadorCameraPose, seconds: number): void {
    this.flight = flight;
    this.flightStart = { ...this.pose };
    this.flightEnd = destination;
    this.flightProgress = 0;
    this.flightDuration = seconds;
    this.startVelocity = this.velocity;
  }

  private advanceFlight(deltaSeconds: number): void {
    const previous = this.pose;
    this.flightProgress = Math.min(1, this.flightProgress + deltaSeconds / this.flightDuration);
    const progress = smootherStep(this.flightProgress);
    /* na chegada, o olhar só sobe para o horizonte depois de passar pelas nuvens */
    const elevationProgress =
      this.flight === "arrival" ? smootherStep((this.flightProgress - 0.42) / 0.58) : progress;
    const momentum = carryMomentum(this.flightProgress) * this.flightDuration;

    const pose = { ...previous };
    for (const key of poseKeys) {
      pose[key] =
        lerp(
          this.flightStart[key],
          this.flightEnd[key],
          key === "elevation" ? elevationProgress : progress,
        ) +
        (this.startVelocity[key] ?? 0) * momentum;
    }
    this.pose = pose;
    if (deltaSeconds <= 0) return;
    this.velocity = {};
    if (this.flightProgress >= 1) return;
    for (const key of momentumKeys) {
      this.velocity[key] = (pose[key] - previous[key]) / deltaSeconds;
    }
  }

  private placeCamera(
    { viewport, prefersReducedMotion }: FrameContext,
    time: number,
    pointer: { x: number; y: number },
  ): void {
    const { camera, pose } = this;
    const sway = prefersReducedMotion ? 0 : 1;
    const heading = pose.heading + pointer.x * 1.6 * sway;
    const elevation =
      pose.elevation + pointer.y * 0.9 * sway + Math.sin(time * 0.5) * 0.12 * sway;

    camera.fov = viewport.isNarrow ? pose.narrowFieldOfView : WIDE_FIELD_OF_VIEW;
    camera.aspect = viewport.aspect;
    camera.position.set(pose.x, pose.y + Math.sin(time * 0.62) * 0.05 * sway, pose.z);
    camera.rotation.set(
      MathUtils.degToRad(elevation),
      MathUtils.degToRad(-heading),
      Math.sin(time * 0.41) * 0.0035 * sway,
      "YXZ",
    );
    camera.updateMatrixWorld();
    camera.updateProjectionMatrix();

    /* desloca o centro da imagem para abrir espaço aos textos */
    camera.projectionMatrix.elements[8] = viewport.isNarrow ? 0 : -WIDE_SHIFT;
    camera.projectionMatrix.elements[9] = viewport.isNarrow ? -pose.narrowLift : 0;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  }
}
