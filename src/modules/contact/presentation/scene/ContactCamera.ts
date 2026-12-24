import { Vector3 } from "three";
import type { Viewport } from "@/shared/three/frame-context";
import { toGlobePosition } from "@/shared/three/geographic-coordinates";
import {
  OrbitalSectionCamera,
  type CameraFrame,
  type Framing,
} from "@/shared/three/orbital-section/OrbitalSectionCamera";
import { contactStops } from "../../domain/contact-stop";
import { STATION_SCALE, stationAxes } from "./contact-layout";

/** Longitude do Sol em cada parada. Na despedida, ele nasce atrás do planeta. */
const SUN_LONGITUDES = [-142, -150, -218];
const FAREWELL_STOP = contactStops.indexOf("farewell");
const PATHS_STOP = contactStops.indexOf("contact-paths");
/** Abaixo desta proporção de tela, a câmera recua para os objetos caberem ao lado do texto. */
const STATION_ASPECT = 1.72;
const north = new Vector3(0, 1, 0);
const planetCenter = new Vector3();

/** Câmera do Contato: o planeta conectado, os quatro caminhos e o amanhecer da despedida. */
export class ContactCamera extends OrbitalSectionCamera {
  private readonly axisX = new Vector3();
  private readonly axisY = new Vector3();
  private readonly axisZ = new Vector3();

  constructor() {
    super(SUN_LONGITUDES);
  }

  protected aim(target: Framing, stopIndex: number, frame: CameraFrame): void {
    if (stopIndex === PATHS_STOP) this.aimAtPaths(target, frame);
    else if (stopIndex === FAREWELL_STOP) this.aimAtSunrise(target, frame);
    else this.aimAtPlanet(target, frame);
  }

  protected override getSunLatitude(stopIndex: number, viewport: Viewport): number {
    if (stopIndex !== FAREWELL_STOP) return super.getSunLatitude(stopIndex, viewport);
    return viewport.isNarrow ? 28.1 : 30.2;
  }

  private aimAtPlanet(target: Framing, { viewport, pointer }: CameraFrame): void {
    const { isNarrow } = viewport;
    target.position.copy(
      toGlobePosition(
        { latitude: 8 + pointer.y * 1.2, longitude: -31 + pointer.x * 2 },
        isNarrow ? 5.3 : 3.55,
      ),
    );
    this.lookAt(target, planetCenter, north);
    target.offset = isNarrow ? { x: 0, y: 0.34 } : { x: 0.42, y: -0.02 };
    target.sky = { x: -0.62, y: 0.62 };
  }

  private aimAtPaths(target: Framing, { viewport, pointer }: CameraFrame): void {
    const { axisX, axisY, axisZ } = this;
    const { isNarrow, aspect } = viewport;
    stationAxes.extractBasis(axisX, axisY, axisZ);
    const lookAt = new Vector3(0, -0.03 * STATION_SCALE, 0).applyMatrix4(stationAxes);
    const distance = isNarrow ? 11.4 : 5.4 * Math.max(1, STATION_ASPECT / aspect);
    target.position
      .copy(lookAt)
      .addScaledVector(axisZ, STATION_SCALE * distance)
      .addScaledVector(axisY, STATION_SCALE * (isNarrow ? 1.1 : 0.62) + pointer.y * 0.006)
      .addScaledVector(axisX, pointer.x * 0.012);
    this.lookAt(target, lookAt, target.position.clone().normalize());
    target.offset = isNarrow ? { x: 0, y: 0.545 } : { x: 0.38, y: 0.1 };
    target.sky = { x: -0.55, y: 0.7 };
  }

  /** Olha para o céu logo acima do horizonte, onde o Sol nasce e o nome se forma. */
  private aimAtSunrise(target: Framing, { viewport, pointer }: CameraFrame): void {
    const { isNarrow } = viewport;
    target.position.copy(
      toGlobePosition(
        { latitude: -4 + pointer.y * 0.8, longitude: -38 + pointer.x * 1.6 },
        isNarrow ? 3 : 2.45,
      ),
    );
    const direction = target.position.clone().normalize();
    const aboveHorizon = north
      .clone()
      .addScaledVector(direction, -direction.y)
      .normalize()
      .multiplyScalar(isNarrow ? 1.36 : 1.24);
    this.lookAt(target, aboveHorizon, north);
    target.offset = { x: 0, y: 0 };
    target.sky = isNarrow ? { x: -0.4, y: 0.92 } : { x: -0.7, y: 0.02 };
  }
}
