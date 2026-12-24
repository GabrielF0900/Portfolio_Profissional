import { CylinderGeometry, Group, SphereGeometry, type IUniform, type ShaderMaterial } from "three";
import { clamp } from "@/shared/math/interpolation";
import { createLightDust } from "@/shared/three/station/light-dust";
import { createLightPlane } from "@/shared/three/station/light-plane";
import { createMetalMesh, type SolidMesh } from "@/shared/three/station/metal";
import { placed, rotated } from "@/shared/three/station/part-geometry";
import { stationColors } from "@/shared/three/station/station-colors";
import type { StationContext } from "@/shared/three/station/station-context";
import { satelliteColors } from "../satellite/satellite-colors";
import weldingFlare from "./shaders/welding-flare.chunk.glsl";
import weldingSparks from "./shaders/welding-sparks.chunk.glsl";

const SEGMENT_LENGTH = 0.36;
const LONGEST_REACH = 0.7;
const BASE_Y = -0.38;
/** Faixas laranja de sinalização, em fração do comprimento de cada segmento. */
const BAND_HEIGHTS = [0.2, 0.8] as const;

/** Braço robótico de duas juntas que solda a linha de montagem de um selo. */
export class WeldingArm {
  readonly object = new Group();
  private readonly shoulder = new Group();
  private readonly elbow = new Group();
  private readonly sparks;

  /** `side` diz de que lado do selo o braço fica: -1 à esquerda, 1 à direita. */
  constructor(
    context: StationContext,
    opacity: IUniform<number>,
    metal: ShaderMaterial,
    badgeX: number,
    private readonly side: -1 | 1,
  ) {
    const flare = createLightPlane(context, {
      shape: weldingFlare,
      color: [1, 0.72, 0.4],
      size: [0.24, 0.24],
      opacity,
      renderOrder: 7,
    });
    flare.position.y = SEGMENT_LENGTH;
    this.elbow.position.y = SEGMENT_LENGTH;
    this.elbow.add(this.createSegment(0.014, metal), flare);
    this.shoulder.position.set(badgeX + side * 0.47, BASE_Y, 0.02);
    this.shoulder.add(this.createSegment(0.018, metal), this.elbow);
    this.sparks = createLightDust(context, {
      motion: weldingSparks,
      count: context.isCompact ? 12 : 30,
      color: [1, 0.7, 0.36],
      size: 6,
      opacity,
    });
    this.object.add(this.shoulder, this.sparks);
  }

  /** Dobra as duas juntas até a ponta tocar o ponto de solda. */
  reach(x: number, y: number): void {
    const deltaX = x - this.shoulder.position.x;
    const deltaY = y - this.shoulder.position.y;
    const distance = Math.min(LONGEST_REACH, Math.hypot(deltaX, deltaY));
    const direction = Math.atan2(-deltaX, deltaY);
    const bend = Math.acos(clamp(distance / (2 * SEGMENT_LENGTH), -1, 1));
    this.shoulder.rotation.z = direction - this.side * bend;
    this.elbow.rotation.z = this.side * 2 * bend;
    this.sparks.position.set(x, y, 0.03);
  }

  private createSegment(radius: number, metal: ShaderMaterial): SolidMesh {
    const tube = new CylinderGeometry(radius, radius * 1.3, SEGMENT_LENGTH, 10);
    return createMetalMesh(
      [
        { geometry: placed(tube, 0, SEGMENT_LENGTH / 2, 0), color: satelliteColors.white },
        ...BAND_HEIGHTS.map((height) => ({
          geometry: placed(
            new CylinderGeometry(radius * 1.42, radius * 1.42, 0.034, 14),
            0,
            SEGMENT_LENGTH * height,
            0,
          ),
          color: satelliteColors.orange,
        })),
        {
          geometry: placed(
            new CylinderGeometry(radius * 0.34, radius * 0.34, SEGMENT_LENGTH * 0.62, 6),
            0,
            SEGMENT_LENGTH / 2,
            radius * 1.25,
          ),
          color: stationColors.cyanLight,
        },
        { geometry: new SphereGeometry(radius * 1.9, 18, 12), color: stationColors.steel },
        {
          geometry: rotated(
            new CylinderGeometry(radius * 1.05, radius * 1.05, radius * 4.2, 16),
            Math.PI / 2,
          ),
          color: satelliteColors.amberLight,
        },
      ],
      metal,
    );
  }
}
