import { Vector3 } from "three";
import { lerp } from "@/shared/math/interpolation";
import {
  OrbitalSectionCamera,
  type CameraFrame,
  type FlightRadii,
  type Framing,
} from "@/shared/three/orbital-section/OrbitalSectionCamera";
import { stationAxes, toWorldPosition } from "./route-layout";

/** Longitude do Sol em cada parada: visão geral e as quatro estações. */
const SUN_LONGITUDES = [50, 48, 46, 42, 38];
/** Abaixo desta proporção de tela, a visão geral recua para a rota caber. */
const OVERVIEW_ASPECT = 1.86;
/** Altura extra no meio de cada voo, para a câmera passar por cima da rota. */
const FLIGHT_ARC = 0.012;

/** Câmera da Experiência: voa de estação em estação, sempre com o planeta embaixo. */
export class ExperienceCamera extends OrbitalSectionCamera {
  private readonly axisX = new Vector3();
  private readonly axisY = new Vector3();
  private readonly axisZ = new Vector3();

  constructor() {
    super(SUN_LONGITUDES);
  }

  protected aim(target: Framing, stopIndex: number, { viewport, pointer }: CameraFrame): void {
    const { axisX, axisY, axisZ } = this;
    const { isNarrow, aspect } = viewport;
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
    this.lookAt(target, lookAt, target.position.clone().normalize());
    target.offset.x = isNarrow ? 0 : isOverview ? 0.43 : 0.4;
    target.offset.y = isNarrow ? 0.4 : 0.05;
    target.sky.x = isNarrow ? 0.1 : -0.22 - 0.07 * stopIndex;
    target.sky.y = isNarrow ? 0.8 : 0.7;
  }

  protected getFlightRadius({ start, end, progress, stopsCrossed }: FlightRadii): number {
    const arc = Math.sin(Math.PI * progress) * FLIGHT_ARC * Math.min(2, stopsCrossed);
    return lerp(start, end, progress) + arc;
  }
}
