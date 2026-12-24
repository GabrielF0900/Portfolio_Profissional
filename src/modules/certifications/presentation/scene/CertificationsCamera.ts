import { Vector3 } from "three";
import { lerp } from "@/shared/math/interpolation";
import {
  OrbitalSectionCamera,
  type CameraFrame,
  type FlightRadii,
  type Framing,
} from "@/shared/three/orbital-section/OrbitalSectionCamera";
import { orbitNormal, STATION_SCALE, stationAxes } from "./constellation-layout";

/** Longitude do Sol em cada parada: visão geral e os cinco satélites. */
const SUN_LONGITUDES = [-52, -113, -98, -84, -80, -64];
const MIDDLE_STATION = 2;
/** Abaixo desta proporção de tela, a câmera recua para o satélite caber ao lado do texto. */
const STATION_ASPECT = 1.72;

/** Câmera das Certificações: vê a órbita de cima e desce até cada satélite. */
export class CertificationsCamera extends OrbitalSectionCamera {
  private readonly axisX = new Vector3();
  private readonly axisY = new Vector3();
  private readonly axisZ = new Vector3();

  constructor() {
    super(SUN_LONGITUDES);
  }

  protected aim(target: Framing, stopIndex: number, frame: CameraFrame): void {
    if (stopIndex === 0) this.aimAtOrbit(target, frame);
    else this.aimAtStation(target, stopIndex, frame);
  }

  /** Escala logarítmica: perto do planeta, a câmera anda devagar. */
  protected getFlightRadius({ start, end, progress }: FlightRadii): number {
    return 1 + Math.exp(lerp(Math.log(start - 1), Math.log(end - 1), progress));
  }

  private aimAtOrbit(target: Framing, { viewport, pointer }: CameraFrame): void {
    const { axisX, axisY, axisZ } = this;
    const { isNarrow } = viewport;
    stationAxes[MIDDLE_STATION].extractBasis(axisX, axisY, axisZ);
    target.position
      .copy(axisY)
      .multiplyScalar(isNarrow ? 6.7 : 3.75)
      .addScaledVector(axisZ, (isNarrow ? 3.1 : 1.75) - pointer.y * 0.03)
      .addScaledVector(axisX, pointer.x * 0.05);
    this.lookAt(target, axisY.clone().multiplyScalar(isNarrow ? 0 : 0.1), orbitNormal);
    target.offset = isNarrow ? { x: 0, y: 0.36 } : { x: 0.4, y: -0.13 };
    target.sky = isNarrow ? { x: 0.1, y: 0.8 } : { x: -0.55, y: 0.66 };
  }

  private aimAtStation(
    target: Framing,
    stopIndex: number,
    { viewport, pointer }: CameraFrame,
  ): void {
    const { axisX, axisY, axisZ } = this;
    const { isNarrow, aspect } = viewport;
    const axes = stationAxes[stopIndex - 1];
    axes.extractBasis(axisX, axisY, axisZ);
    const lookAt = new Vector3(0, 0.02 * STATION_SCALE, 0).applyMatrix4(axes);
    const forward = isNarrow ? 9.4 : 4.75 * Math.max(1, STATION_ASPECT / aspect);
    target.position
      .copy(lookAt)
      .addScaledVector(axisZ, STATION_SCALE * forward)
      .addScaledVector(axisY, STATION_SCALE * (isNarrow ? 1.7 : 0.86) + pointer.y * 0.007)
      .addScaledVector(axisX, pointer.x * 0.012);
    this.lookAt(target, lookAt, target.position.clone().normalize());
    target.offset = isNarrow ? { x: 0, y: 0.4 } : { x: 0.4, y: 0.06 };
    target.sky = isNarrow ? { x: 0.1, y: 0.8 } : { x: -0.3 - 0.05 * stopIndex, y: 0.66 };
  }
}
