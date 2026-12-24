import { MathUtils, Matrix4, Quaternion, Vector3 } from "three";
import { clamp, easeFactor, smootherStep } from "@/shared/math/interpolation";
import type { FrameContext } from "@/shared/three/frame-context";
import type { SectionCameraView } from "@/shared/three/section-camera-view";

/** Distância da câmera, em comprimentos da estação. */
const WIDE_DISTANCE = 1.78;
const NARROW_DISTANCE = 3.3;
const APPROACH_SECONDS = 4.6;
const DEPARTURE_SECONDS = 3.4;
/** Volta lenta da câmera em torno da estação, em radianos por segundo. */
const TURN_SPEED = 0.045;
/** Ângulo da câmera a partir da proa: mostra os módulos na frente da treliça. */
const VIEW_AZIMUTH = 0.42;
const VIEW_ELEVATION = 0.3;
/** O Sol fica alto, atrás do ombro da câmera, com a Terra iluminada embaixo. */
const SUN_AZIMUTH = VIEW_AZIMUTH - 0.85;
const SUN_ELEVATION = 0.62;

export interface StationPose {
  position: Vector3;
  /** Lado oposto à Terra. */
  up: Vector3;
  /** Direção do voo. */
  forward: Vector3;
  length: number;
}

/** Câmera que voa ao lado da estação, com a Terra passando embaixo. */
export class StationCamera implements SectionCameraView {
  readonly position = new Vector3(0, 0, 2);
  readonly quaternion = new Quaternion();
  readonly offset = { x: 0, y: 0 };
  readonly sky = { x: -0.62, y: 0.62 };
  sunLatitude = 0;
  sunLongitude = 0;
  presence = 0;
  private progress = 0;
  private angle = 0;
  private readonly pointer = { x: 0, y: 0 };
  private readonly side = new Vector3();
  private readonly sun = new Vector3();
  private readonly cameraPosition = new Vector3();
  private readonly orientation = new Matrix4();

  update(
    { camera, deltaSeconds, viewport, prefersReducedMotion }: FrameContext,
    station: StationPose,
    isFollowing: boolean,
    pointer: Readonly<{ x: number; y: number }>,
  ): void {
    const seconds = prefersReducedMotion
      ? 0.4
      : isFollowing
        ? APPROACH_SECONDS
        : DEPARTURE_SECONDS;
    this.progress = clamp(this.progress + ((isFollowing ? 1 : -1) * deltaSeconds) / seconds);
    this.presence = smootherStep(this.progress);
    if (this.presence === 0) {
      this.angle = 0;
      return;
    }
    if (!prefersReducedMotion) this.angle += deltaSeconds * TURN_SPEED;
    const ease = easeFactor(deltaSeconds, 2);
    this.pointer.x += (pointer.x - this.pointer.x) * ease;
    this.pointer.y += (pointer.y - this.pointer.y) * ease;
    this.offset.y = viewport.isNarrow ? 0.2 : 0.24;
    this.cameraPosition.copy(camera.position);
    this.place(station, viewport.isNarrow ? NARROW_DISTANCE : WIDE_DISTANCE);
  }

  private place({ position, up, forward, length }: StationPose, distance: number): void {
    const azimuth = VIEW_AZIMUTH + Math.sin(this.angle) * 0.6 + this.pointer.x * 0.35;
    const elevation = VIEW_ELEVATION + Math.sin(this.angle * 0.7) * 0.1 + this.pointer.y * 0.16;
    this.side.crossVectors(up, forward);
    const aim = (target: Vector3, azimuthAngle: number, elevationAngle: number) =>
      target
        .set(0, 0, 0)
        .addScaledVector(forward, Math.cos(azimuthAngle) * Math.cos(elevationAngle))
        .addScaledVector(this.side, Math.sin(azimuthAngle) * Math.cos(elevationAngle))
        .addScaledVector(up, Math.sin(elevationAngle));
    aim(this.position, azimuth, elevation).multiplyScalar(distance * length).add(position);
    /* durante o voo, a câmera olha para a estação de onde estiver */
    const viewpoint = this.presence < 1 ? this.cameraPosition : this.position;
    this.quaternion.setFromRotationMatrix(this.orientation.lookAt(viewpoint, position, up));
    aim(this.sun, SUN_AZIMUTH, SUN_ELEVATION);
    this.sunLongitude = MathUtils.radToDeg(Math.atan2(this.sun.x, this.sun.z));
    this.sunLatitude = MathUtils.radToDeg(Math.asin(this.sun.y));
  }
}
