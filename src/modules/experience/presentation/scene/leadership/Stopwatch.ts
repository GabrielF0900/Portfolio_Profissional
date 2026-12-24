import {
  BoxGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  TorusGeometry,
  type IUniform,
  type ShaderMaterial,
} from "three";
import { lerp, smoothStep } from "@/shared/math/interpolation";
import type { ColoredPart, Rgb } from "@/shared/three/merge-colored-geometries";
import { createLightPlane } from "@/shared/three/station/light-plane";
import { createMetalMesh } from "@/shared/three/station/metal";
import type { StationFrame } from "@/shared/three/station/OrbitalStation";
import { placed, rotated } from "@/shared/three/station/part-geometry";
import { stationColors } from "@/shared/three/station/station-colors";
import type { StationContext } from "@/shared/three/station/station-context";
import type { Achievement } from "./Achievement";
import speedLines from "./shaders/speed-lines.chunk.glsl";
import stopwatchArc from "./shaders/stopwatch-arc.chunk.glsl";

const { steel } = stationColors;
const FULL_TURN = 2 * Math.PI;
const CYCLE_SECONDS = 7;
/** Fração da volta que sobra depois da automação. */
const REDUCED_TIME = 0.25;
const SMALL_DIAL_HEIGHT = -0.085;
const HEIGHT = 0.06;

function createTickMark(index: number): ColoredPart {
  const angle = (index * Math.PI) / 30;
  const isMajor = index % 5 === 0;
  const length = index % 15 === 0 ? 0.034 : isMajor ? 0.024 : 0.01;
  const mark = new BoxGeometry(length, isMajor ? 0.009 : 0.004, 0.008);
  return {
    geometry: placed(rotated(mark, 0, 0, angle), Math.cos(angle) * 0.17, Math.sin(angle) * 0.17, 0.014),
    color: isMajor ? [1.5, 1.7, 2] : [0.7, 0.85, 1.1],
  };
}

function createCaseParts(): ColoredPart[] {
  const sideButton = rotated(new CylinderGeometry(0.018, 0.018, 0.05, 10), 0, 0, -0.7);
  return [
    { geometry: new TorusGeometry(0.215, 0.026, 16, 72), color: steel },
    { geometry: new TorusGeometry(0.19, 0.005, 8, 64), color: [1.6, 1, 0.5] },
    { geometry: placed(new CylinderGeometry(0.026, 0.026, 0.06, 12), 0, 0.265, 0), color: steel },
    {
      geometry: placed(new CylinderGeometry(0.045, 0.045, 0.03, 16), 0, 0.3, 0),
      color: [1.4, 0.72, 0.32],
    },
    { geometry: placed(sideButton, 0.172, 0.2, 0), color: steel },
    {
      geometry: rotated(new CylinderGeometry(0.2, 0.2, 0.02, 56), Math.PI / 2),
      color: [0.07, 0.13, 0.34],
    },
    ...Array.from({ length: 60 }, (_, index) => createTickMark(index)),
  ];
}

function createHandParts(width: number, length: number, color: Rgb): ColoredPart[] {
  return [
    { geometry: placed(new BoxGeometry(width, length, 0.008), 0, length * 0.43, 0), color },
    {
      geometry: rotated(new CylinderGeometry(0.018, 0.018, 0.014, 14), Math.PI / 2),
      color: [0.9, 0.92, 0.96],
    },
  ];
}

/** Volta inteira que encolhe para um quarto: o deploy ficou mais rápido. */
function getMeasuredTime(time: number): number {
  const second = time % CYCLE_SECONDS;
  const restart = smoothStep((second - 6.4) / 0.6);
  return lerp(1, REDUCED_TIME, smoothStep((second - 0.8) / 2.4)) * (1 - restart) + restart;
}

/** Cronômetro do deploy mais rápido. */
export class Stopwatch implements Achievement {
  readonly object = new Group();
  private readonly arc;
  private readonly mainHand;
  private readonly smallHand;
  private readonly smallDial;

  constructor(
    context: StationContext,
    metal: ShaderMaterial,
    private readonly opacity: IUniform<number>,
  ) {
    this.arc = createLightPlane(context, {
      shape: stopwatchArc,
      color: [1, 0.62, 0.3],
      size: [0.4, 0.4],
      opacity,
    });
    this.arc.position.z = 0.018;
    this.mainHand = createMetalMesh(createHandParts(0.012, 0.155, [2.2, 1.4, 0.8]), metal);
    this.mainHand.position.z = 0.026;
    this.smallHand = createMetalMesh(createHandParts(0.006, 0.055, [0.8, 1.6, 2.4]), metal);
    this.smallHand.position.set(0, SMALL_DIAL_HEIGHT, 0.022);
    this.smallHand.scale.setScalar(0.8);
    this.smallDial = new Mesh(
      new TorusGeometry(0.055, 0.0035, 6, 40),
      new MeshBasicMaterial({ color: 0x8fd0ff, transparent: true }),
    );
    this.smallDial.position.set(0, SMALL_DIAL_HEIGHT, 0.018);
    this.smallDial.renderOrder = 3.6;
    const speed = createLightPlane(context, {
      shape: speedLines,
      color: [1, 0.7, 0.4],
      size: [0.34, 0.36],
      opacity,
    });
    speed.position.set(-0.31, 0, -0.02);
    this.object.add(
      createMetalMesh(createCaseParts(), metal),
      this.arc,
      this.mainHand,
      this.smallHand,
      this.smallDial,
      speed,
    );
  }

  update({ time, prefersReducedMotion }: StationFrame): void {
    const measuredTime = prefersReducedMotion ? REDUCED_TIME : getMeasuredTime(time);
    this.arc.material.uniforms.uPulse.value = measuredTime;
    this.mainHand.rotation.z = -measuredTime * FULL_TURN;
    this.smallHand.rotation.z = prefersReducedMotion ? 0 : -time * 2.4;
    this.smallDial.material.opacity = 0.8 * this.opacity.value;
    this.object.rotation.y = Math.sin(time * 0.4) * 0.22;
    this.object.position.y = HEIGHT + Math.sin(time * 0.8) * 0.01;
  }
}
