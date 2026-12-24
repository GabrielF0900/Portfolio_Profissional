import { MathUtils } from "three";
import { clamp, lerp, smootherStep } from "@/shared/math/interpolation";
import type { Viewport } from "@/shared/three/frame-context";
import type { DatacenterCameraPose } from "../datacenter-camera-poses";
import { FACADE_Z } from "../datacenter-layout";
import { followSmoothPath, type PathPoint } from "./smooth-path";

/** Posição (x, y, z), ponto para onde a câmera olha (x, y, z) e abertura da lente. */
type FlightValues = readonly [number, number, number, number, number, number, number];

/** Sobre a cidade, em volta do prédio, pela avenida, diante da porta e pela recepção. */
const flightPath: readonly PathPoint<FlightValues>[] = [
  { time: 0, values: [120, 190, 300, -20, 0, -160, 48] },
  { time: 0.16, values: [92, 128, 222, -10, 4, -90, 46] },
  { time: 0.33, values: [44, 58, 142, -2, 5, -30, 44] },
  { time: 0.47, values: [9, 21, 97, 0, 5.5, 0, 42] },
  { time: 0.58, values: [0, 11, 84, 0, 5.6, 0, 41] },
  { time: 0.67, values: [0, 8.6, 73, 0, 5.4, 2, 41] },
  { time: 0.77, values: [0, 4, 48, 0, 4.2, 4, 41] },
  { time: 0.86, values: [0, 2.2, 28, 0, 2.5, 4, 41] },
  { time: 0.935, values: [0, 1.8, 15.2, 0, 2, -6, 40] },
  { time: 1, values: [-0.25, 1.72, 4.2, -0.25, 2.005, -6.68, 38] },
];
const NARROW_FIELD_OF_VIEW = 56;
/** Proporção de tela em que a fachada inteira cabe. */
const FACADE_ASPECT = 1.62;

/** Pose da câmera durante a chegada. No fim, ela se encaixa na primeira parada. */
export function getArrivalPose(
  progress: number,
  destination: DatacenterCameraPose,
  { aspect, isNarrow }: Viewport,
): DatacenterCameraPose {
  const values = followSmoothPath(flightPath, progress);
  let [x, y, z] = values;
  const [, , , targetX, targetY, targetZ, fieldOfView] = values;

  /* em janela estreita a câmera recua, para o prédio caber inteiro */
  const recoil = Math.max(1, FACADE_ASPECT / aspect) - 1;
  const nearBuilding = smootherStep((z - 20) / 45) * smootherStep((230 - z) / 90);
  z += (z - FACADE_Z) * recoil * nearBuilding * (isNarrow ? 0.42 : 0.9);
  y += recoil * nearBuilding * (isNarrow ? 9 : 5);

  const [dx, dy, dz] = [targetX - x, targetY - y, targetZ - z];
  const arrival = smootherStep(clamp((progress - 0.82) / 0.18));
  const landing = smootherStep(clamp((progress - 0.93) / 0.07));
  const lens = isNarrow
    ? lerp(destination.fieldOfView, NARROW_FIELD_OF_VIEW, smootherStep((z - 6) / 30))
    : fieldOfView;
  x = lerp(x, destination.x, landing);
  y = lerp(y, destination.y, landing);
  z = lerp(z, destination.z, landing);
  return {
    x,
    y,
    z,
    heading: lerp(MathUtils.radToDeg(Math.atan2(dx, -dz)), destination.heading, arrival),
    elevation: lerp(
      MathUtils.radToDeg(Math.atan2(dy, Math.hypot(dx, dz))),
      destination.elevation,
      arrival,
    ),
    fieldOfView: lerp(lens, destination.fieldOfView, arrival),
    shiftX: destination.shiftX * arrival,
    shiftY: lerp(isNarrow ? 0.06 : 0, destination.shiftY, arrival),
  };
}
