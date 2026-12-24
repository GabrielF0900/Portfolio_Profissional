import {
  BoxGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  type IUniform,
} from "three";
import { smoothStep } from "@/shared/math/interpolation";
import { createMetalMesh } from "@/shared/three/station/metal";
import { placed, rotated } from "@/shared/three/station/part-geometry";
import { stationColors } from "@/shared/three/station/station-colors";
import type { StationContext } from "@/shared/three/station/station-context";
import solarCellsFragment from "./shaders/solar-cells.frag.glsl";
import solarCellsVertex from "./shaders/solar-cells.vert.glsl";

export interface SolarWingOptions {
  /** Lado do satélite: -1 à esquerda, 1 à direita. */
  side: -1 | 1;
  /** Distância do centro do satélite até a primeira dobradiça. */
  start: number;
  panelCount?: number;
  panelSize?: readonly [width: number, height: number];
}

const PANEL_GAP = 0.012;
const STRUT_LENGTH = 0.1;

/** Asa de painéis solares articulados, que se desdobram quando o satélite aparece. */
export class SolarWing {
  readonly object = new Group();
  private readonly hinges: Group[] = [];

  constructor(
    private readonly context: StationContext,
    private readonly opacity: IUniform<number>,
    private readonly metal: ShaderMaterial,
    private readonly options: SolarWingOptions,
  ) {
    const { side, start, panelCount = 2, panelSize = [0.3, 0.4] } = options;
    this.object.position.x = side * start;
    this.object.add(this.createStrut());

    let parent = this.object;
    for (let index = 0; index < panelCount; index++) {
      const hinge = new Group();
      if (index > 0) hinge.position.x = side * (panelSize[0] + PANEL_GAP);
      hinge.add(...this.createPanel(panelSize));
      parent.add(hinge);
      this.hinges.push(hinge);
      parent = hinge;
    }
  }

  /** De 0, dobrada, a 1, aberta. Os painéis se abrem um depois do outro. */
  unfold(progress: number): void {
    this.hinges.forEach((hinge, index) => {
      const foldedAngle = index === 0 ? 1.35 : 2.7;
      const direction = index % 2 ? -1 : 1;
      hinge.rotation.y =
        direction * this.options.side * foldedAngle * (1 - smoothStep(progress * 1.5 - index * 0.3));
    });
  }

  private createStrut(): Mesh {
    const geometry = rotated(new CylinderGeometry(0.01, 0.01, STRUT_LENGTH, 8), 0, 0, Math.PI / 2);
    const strut = createMetalMesh([{ geometry, color: stationColors.steel }], this.metal);
    strut.position.x = -this.options.side * 0.04;
    return strut;
  }

  private createPanel([width, height]: readonly [number, number]): Mesh[] {
    const { side } = this.options;
    const cells = new Mesh(
      new PlaneGeometry(width, height),
      new ShaderMaterial({
        uniforms: { uTime: this.context.uniforms.uTime, uOpacity: this.opacity },
        transparent: true,
        side: DoubleSide,
        vertexShader: solarCellsVertex,
        fragmentShader: solarCellsFragment,
      }),
    );
    cells.position.x = (side * width) / 2;
    cells.renderOrder = 3.5;

    const color = stationColors.steel;
    const frame = createMetalMesh(
      [
        ...[-1, 1].map((edge) => ({
          geometry: placed(
            new BoxGeometry(width, 0.01, 0.014),
            (side * width) / 2,
            (edge * height) / 2,
            0,
          ),
          color,
        })),
        { geometry: placed(new BoxGeometry(0.012, height, 0.016), side * width, 0, 0), color },
      ],
      this.metal,
    );
    return [cells, frame];
  }
}
