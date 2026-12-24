import { MathUtils } from "three";
import { clamp, lerp, smootherStep } from "@/shared/math/interpolation";
import type { Viewport } from "@/shared/three/frame-context";
import { followSmoothPath, type PathPoint } from "../arrival/smooth-path";
import type { DatacenterCameraPose } from "../datacenter-camera-poses";
import { CORE_POSITION } from "../datacenter-layout";

/** Roteiro da saída, em segundos: o mergulho no núcleo, a fibra e a subida sobre a cidade. */
export const LAUNCH_SECONDS = 17;
const DIVE_END = 4.2;
const CLIMB_START = 6.6;
/** A lente se abre no mergulho, e o núcleo parece engolir a câmera. */
const DIVE_FIELD_OF_VIEW = 74;
const DIVE_END_DISTANCE = 0.62;

/** Posição (x, y, z), ponto para onde a câmera olha (x, y, z) e abertura da lente. */
type FlightValues = readonly [number, number, number, number, number, number, number];

/** Do telhado, a câmera sobe acompanhando a luz até as nuvens. */
const climbPath: readonly PathPoint<FlightValues>[] = [
  { time: 0, values: [0, 24, 50, 0, 11, -16, 62] },
  { time: 0.24, values: [9, 34, 62, 0, 20, -16, 52] },
  { time: 0.5, values: [34, 88, 96, -2, 42, -24, 47] },
  { time: 0.76, values: [62, 205, 138, -6, 120, -60, 46] },
  { time: 1, values: [70, 420, 170, -20, 455, -160, 50] },
];
const CLIMB_ASPECT = 1.5;

/** Segundos desde que a cidade começa a aparecer, para a luz e a onda nas ruas. */
export function getSecondsOverCity(seconds: number): number {
  return Math.max(0, seconds - CLIMB_START + 0.6);
}

export function isOverCity(seconds: number): boolean {
  return seconds >= DIVE_END;
}

/** Quanto o núcleo já se expandiu para receber a câmera, de 0 a 1. */
export function getCoreCharge(seconds: number): number {
  return smootherStep(seconds / DIVE_END);
}

function getDivePose(progress: number, start: DatacenterCameraPose): DatacenterCameraPose {
  const cubic = progress ** 3;
  const advance = lerp(smootherStep(progress * 1.05), cubic, 0.45);
  const centering = smootherStep(progress * 1.4);
  return {
    x: lerp(start.x, CORE_POSITION.x, advance),
    y: lerp(start.y, CORE_POSITION.y, advance),
    z: lerp(start.z, CORE_POSITION.z + DIVE_END_DISTANCE, advance),
    heading: lerp(start.heading, 0, advance),
    elevation: lerp(start.elevation, 0, advance),
    fieldOfView: lerp(start.fieldOfView, DIVE_FIELD_OF_VIEW, cubic),
    shiftX: lerp(start.shiftX, 0, centering),
    shiftY: lerp(start.shiftY, 0, centering),
  };
}

function getClimbPose(progress: number, { aspect, isNarrow }: Viewport): DatacenterCameraPose {
  const [pathX, y, pathZ, targetX, targetY, targetZ, fieldOfView] = followSmoothPath(
    climbPath,
    progress,
  );
  /* em janela estreita a câmera recua, para o prédio caber inteiro */
  const recoil = Math.max(1, CLIMB_ASPECT / aspect) - 1;
  const x = pathX * (isNarrow ? 0.45 : 1);
  const z = pathZ + recoil * 46 * (1 - progress);
  const [dx, dy, dz] = [targetX - x, targetY - y, targetZ - z];
  return {
    x,
    y,
    z,
    heading: MathUtils.radToDeg(Math.atan2(dx, -dz)),
    elevation: MathUtils.radToDeg(Math.atan2(dy, Math.hypot(dx, dz))),
    fieldOfView: fieldOfView + (isNarrow ? 10 : 0),
    shiftX: 0,
    shiftY: isNarrow ? 0.06 : 0,
  };
}

/** Pose da câmera na saída. Entre o mergulho e a subida, só a fibra óptica está na tela. */
export function getLaunchPose(
  seconds: number,
  start: DatacenterCameraPose,
  viewport: Viewport,
): DatacenterCameraPose {
  if (!isOverCity(seconds)) return getDivePose(seconds / DIVE_END, start);
  return getClimbPose(clamp((seconds - CLIMB_START) / (LAUNCH_SECONDS - CLIMB_START)), viewport);
}
