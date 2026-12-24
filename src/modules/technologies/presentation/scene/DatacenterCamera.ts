import { MathUtils, PerspectiveCamera } from "three";
import { lerp, smootherStep, smoothStep } from "@/shared/math/interpolation";
import type { FrameContext, Viewport } from "@/shared/three/frame-context";
import type { TechnologyStop } from "../../domain/technology-stop";
import { getArrivalPose } from "./arrival/arrival-flight";
import {
  corridorEntrance,
  getStopPose,
  type DatacenterCameraPose,
} from "./datacenter-camera-poses";
import { FACADE_Z } from "./datacenter-layout";
import { getLaunchPose, LAUNCH_SECONDS } from "./launch/launch-flight";

type Flight = "arrival" | "between-stops" | "departure" | "launch";

const poseKeys = Object.keys(corridorEntrance) as (keyof DatacenterCameraPose)[];
/** Na saída a câmera sobe em direção ao fim do corredor. */
const CLIMB = { height: 0.9, advance: -7, elevation: 12 };
const INDOOR_RANGE = { near: 0.05, far: 80 };
const OUTDOOR_RANGE = { near: 0.5, far: 2400 };
const OUTDOOR_NEAR_PLANE_Z = 20;

/** Câmera que desce até o prédio, entra pela porta e percorre o corredor. */
export class DatacenterCamera {
  readonly camera = new PerspectiveCamera(corridorEntrance.fieldOfView, 1.6, 0.05, 80);
  private pose: DatacenterCameraPose = { ...corridorEntrance };
  private flightStart = this.pose;
  private flight: Flight = "between-stops";
  private flightProgress = 1;
  private flightDuration = 1;
  private stop: TechnologyStop = "datacenter";

  get flightCompletion(): number {
    return this.flightProgress;
  }

  get isDeparting(): boolean {
    return this.flight === "departure";
  }

  /** A câmera está indo embora, pelas nuvens ou pela fibra. */
  get isLeaving(): boolean {
    return this.isDeparting || this.flight === "launch";
  }

  /** Tempo da saída pela fibra, no ritmo do roteiro, ou null fora dela. */
  get launchSeconds(): number | null {
    return this.flight === "launch" ? this.flightProgress * LAUNCH_SECONDS : null;
  }

  get isArriving(): boolean {
    return this.flight === "arrival" && this.flightProgress < 1;
  }

  get currentPose(): Readonly<DatacenterCameraPose> {
    return this.pose;
  }

  /** Desce do céu até a primeira parada. */
  arrive(seconds: number): void {
    this.stop = "datacenter";
    this.startFlight("arrival", seconds);
  }

  /** Começa na porta do corredor, sem passar pela cidade. */
  enterCorridor(): void {
    this.pose = { ...corridorEntrance };
  }

  flyTo(stop: TechnologyStop, seconds: number): void {
    this.stop = stop;
    this.startFlight("between-stops", seconds);
  }

  depart(seconds: number): void {
    this.startFlight("departure", seconds);
  }

  /** Mergulha no núcleo, viaja pela fibra óptica e sobe sobre a cidade. */
  launch(seconds: number): void {
    this.startFlight("launch", seconds);
  }

  update(frame: FrameContext, time: number, pointer: { x: number; y: number }): void {
    this.flightProgress = Math.min(
      1,
      this.flightProgress + frame.deltaSeconds / this.flightDuration,
    );
    this.pose = this.getPose(frame.viewport);
    this.placeCamera(frame, time, pointer);
  }

  private startFlight(flight: Flight, seconds: number): void {
    this.flight = flight;
    this.flightStart = { ...this.pose };
    this.flightProgress = 0;
    this.flightDuration = seconds;
  }

  private getPose(viewport: Viewport): DatacenterCameraPose {
    const { flight, flightProgress, flightStart } = this;
    if (this.launchSeconds !== null) return getLaunchPose(this.launchSeconds, flightStart, viewport);
    const destination = this.getDestination(viewport);
    if (flight === "arrival") return getArrivalPose(flightProgress, destination, viewport);
    const progress =
      flight === "departure"
        ? smoothStep(flightProgress) * flightProgress
        : smootherStep(flightProgress);
    const pose = { ...destination };
    for (const key of poseKeys) pose[key] = lerp(flightStart[key], destination[key], progress);
    return pose;
  }

  private getDestination(viewport: Viewport): DatacenterCameraPose {
    if (!this.isDeparting) return getStopPose(this.stop, viewport);
    const { flightStart } = this;
    return {
      ...flightStart,
      x: flightStart.x * 0.2,
      y: flightStart.y + CLIMB.height,
      z: flightStart.z + CLIMB.advance,
      heading: 0,
      elevation: CLIMB.elevation,
    };
  }

  private placeCamera(
    { viewport, prefersReducedMotion }: FrameContext,
    time: number,
    pointer: { x: number; y: number },
  ): void {
    const { camera, pose } = this;
    const sway = prefersReducedMotion ? 0 : 1;
    camera.fov = pose.fieldOfView;
    camera.aspect = viewport.aspect;
    camera.near = pose.z > OUTDOOR_NEAR_PLANE_Z ? OUTDOOR_RANGE.near : INDOOR_RANGE.near;
    camera.far = pose.z > FACADE_Z - 1 ? OUTDOOR_RANGE.far : INDOOR_RANGE.far;
    camera.position.set(
      pose.x + pointer.x * 0.1 * sway,
      pose.y + (pointer.y * 0.05 + Math.sin(time * 0.5) * 0.012) * sway,
      pose.z,
    );
    camera.rotation.set(
      MathUtils.degToRad(pose.elevation + pointer.y * 0.5 * sway),
      -MathUtils.degToRad(pose.heading + pointer.x * 1.1 * sway),
      0,
      "YXZ",
    );
    camera.updateMatrixWorld();
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[8] = -pose.shiftX;
    camera.projectionMatrix.elements[9] = -pose.shiftY;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  }
}
