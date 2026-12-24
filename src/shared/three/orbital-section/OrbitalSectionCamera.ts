import { Matrix4, Quaternion, Vector3 } from "three";
import { clamp, lerp, smootherStep } from "@/shared/math/interpolation";
import type { Viewport } from "../frame-context";
import type { SectionCameraView } from "../section-camera-view";

export interface Framing {
  position: Vector3;
  quaternion: Quaternion;
  offset: { x: number; y: number };
  sky: { x: number; y: number };
}

export interface CameraFrame {
  deltaSeconds: number;
  viewport: Viewport;
  /** Posição do ponteiro, de -1 a 1. */
  pointer: { x: number; y: number };
}

/** O voo em curso, para calcular a distância da câmera ao centro do planeta. */
export interface FlightRadii {
  start: number;
  end: number;
  progress: number;
  stopsCrossed: number;
}

const SUN_SPEED = 0.6;
const DEFAULT_SUN_LATITUDE = 8;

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

/** Câmera de uma seção em órbita: voa de parada em parada e divide a cena com a do planeta. */
export abstract class OrbitalSectionCamera implements SectionCameraView {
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
  private currentSunLongitude: number;
  private currentSunLatitude = DEFAULT_SUN_LATITUDE;
  private readonly lookMatrix = new Matrix4();

  /** `sunLongitudes` tem a longitude do Sol em cada parada, a começar pela visão geral. */
  constructor(private readonly sunLongitudes: readonly number[]) {
    this.currentSunLongitude = sunLongitudes[0];
  }

  /** Preenche o enquadramento da parada para o quadro atual. */
  protected abstract aim(target: Framing, stopIndex: number, frame: CameraFrame): void;

  /** Altura do Sol na parada. Só muda nas seções em que ele aparece na cena. */
  protected getSunLatitude(_stopIndex: number, _viewport: Viewport): number {
    return DEFAULT_SUN_LATITUDE;
  }

  /** Escala logarítmica: perto do planeta, a câmera anda devagar. */
  protected getFlightRadius({ start, end, progress }: FlightRadii): number {
    return 1 + Math.exp(lerp(Math.log(start - 1), Math.log(end - 1), progress));
  }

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

  get sunLatitude(): number {
    return this.currentSunLatitude;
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
    this.currentSunLongitude = this.sunLongitudes[stopIndex];
  }

  disappear(seconds: number): void {
    this.isPresent = false;
    this.presenceSeconds = seconds;
  }

  /** Sai de cena na hora, quando outra câmera já cobre esta por inteiro. */
  cut(): void {
    this.isPresent = false;
    this.linearPresence = 0;
  }

  flyTo(stopIndex: number, seconds: number): void {
    copyFraming(this.flightStart, this.current);
    this.previousStopIndex = this.stopIndex;
    this.stopIndex = stopIndex;
    this.flightProgress = 0;
    this.flightSeconds = seconds;
  }

  update(frame: CameraFrame): void {
    const { deltaSeconds } = frame;
    const presenceStep = (this.isPresent ? 1 : -1) * (deltaSeconds / this.presenceSeconds);
    this.linearPresence = clamp(this.linearPresence + presenceStep);
    this.moveSun(frame);

    this.aim(this.target, this.stopIndex, frame);
    if (this.flightProgress < 1) this.advanceFlight(deltaSeconds);
    else copyFraming(this.current, this.target);
  }

  protected lookAt(target: Framing, point: Vector3, up: Vector3): void {
    this.lookMatrix.lookAt(target.position, point, up);
    target.quaternion.setFromRotationMatrix(this.lookMatrix);
  }

  private moveSun({ deltaSeconds, viewport }: CameraFrame): void {
    const { stopIndex } = this;
    const ease = 1 - Math.exp(-deltaSeconds * SUN_SPEED);
    this.currentSunLongitude +=
      (this.sunLongitudes[stopIndex] - this.currentSunLongitude) * ease;
    this.currentSunLatitude +=
      (this.getSunLatitude(stopIndex, viewport) - this.currentSunLatitude) * ease;
  }

  private advanceFlight(deltaSeconds: number): void {
    const { current, flightStart, target } = this;
    this.flightProgress = Math.min(1, this.flightProgress + deltaSeconds / this.flightSeconds);
    const progress = smootherStep(this.flightProgress);
    const radius = this.getFlightRadius({
      start: flightStart.position.length(),
      end: target.position.length(),
      progress,
      stopsCrossed: Math.abs(this.stopIndex - this.previousStopIndex),
    });

    current.position
      .copy(flightStart.position)
      .normalize()
      .lerp(target.position.clone().normalize(), progress)
      .normalize()
      .multiplyScalar(radius);
    current.quaternion.slerpQuaternions(flightStart.quaternion, target.quaternion, progress);
    for (const axis of ["x", "y"] as const) {
      current.offset[axis] = lerp(flightStart.offset[axis], target.offset[axis], progress);
      current.sky[axis] = lerp(flightStart.sky[axis], target.sky[axis], progress);
    }
  }
}
