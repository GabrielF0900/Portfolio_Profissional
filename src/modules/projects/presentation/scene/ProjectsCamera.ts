import { Vector3 } from "three";
import {
  OrbitalSectionCamera,
  type CameraFrame,
  type Framing,
} from "@/shared/three/orbital-section/OrbitalSectionCamera";
import { STATION_SCALE, stationAxes } from "./projects-layout";

/** Longitude do Sol em cada parada: visão geral, os cinco projetos e o índice. */
const SUN_LONGITUDES = [-142, -196, -180, -154, -116, -92, -100];
const MIDDLE_STATION = 2;
const INDEX_STOP = 6;
/** O índice é menor que uma arquitetura, então a câmera chega mais perto. */
const INDEX_DISTANCE = 0.92;
/** Abaixo desta proporção de tela, a câmera recua para a arquitetura caber ao lado do texto. */
const STATION_ASPECT = 1.72;
const north = new Vector3(0, 1, 0);

/** Câmera dos Projetos: vê os cinco pontos no planeta e desce até cada arquitetura. */
export class ProjectsCamera extends OrbitalSectionCamera {
  private readonly axisX = new Vector3();
  private readonly axisY = new Vector3();
  private readonly axisZ = new Vector3();

  constructor() {
    super(SUN_LONGITUDES);
  }

  protected aim(target: Framing, stopIndex: number, frame: CameraFrame): void {
    if (stopIndex === 0) this.aimAtPlanet(target, frame);
    else this.aimAtStation(target, stopIndex, frame);
  }

  private aimAtPlanet(target: Framing, { viewport, pointer }: CameraFrame): void {
    const { axisX, axisY, axisZ } = this;
    const { isNarrow } = viewport;
    stationAxes[MIDDLE_STATION].extractBasis(axisX, axisY, axisZ);
    target.position
      .copy(axisY)
      .multiplyScalar(isNarrow ? 6.7 : 3.75)
      .addScaledVector(axisZ, (isNarrow ? 2.2 : 1.2) - pointer.y * 0.03)
      .addScaledVector(axisX, pointer.x * 0.05);
    this.lookAt(target, axisY.clone().multiplyScalar(isNarrow ? 0 : 0.1), north);
    target.offset = isNarrow ? { x: 0, y: 0.36 } : { x: 0.4, y: -0.13 };
    target.sky = isNarrow ? { x: 0.1, y: 0.8 } : { x: -0.55, y: 0.68 };
  }

  private aimAtStation(
    target: Framing,
    stopIndex: number,
    { viewport, pointer }: CameraFrame,
  ): void {
    const { axisX, axisY, axisZ } = this;
    const { isNarrow, aspect } = viewport;
    const isIndex = stopIndex === INDEX_STOP;
    const axes = stationAxes[stopIndex - 1];
    axes.extractBasis(axisX, axisY, axisZ);
    const lookAt = new Vector3(0, 0.02 * STATION_SCALE, 0).applyMatrix4(axes);
    const distance = isNarrow ? 10.6 : 5 * Math.max(1, STATION_ASPECT / aspect);
    target.position
      .copy(lookAt)
      .addScaledVector(axisZ, STATION_SCALE * distance * (isIndex ? INDEX_DISTANCE : 1))
      .addScaledVector(axisY, STATION_SCALE * (isNarrow ? 1.9 : 0.9) + pointer.y * 0.007)
      .addScaledVector(axisX, pointer.x * 0.012);
    this.lookAt(target, lookAt, target.position.clone().normalize());
    target.offset = isNarrow ? { x: 0, y: 0.42 } : { x: 0.43, y: isIndex ? 0.08 : 0.13 };
    target.sky = isNarrow ? { x: 0.1, y: 0.8 } : { x: -0.62 + 0.05 * stopIndex, y: 0.68 };
  }
}
