import { clamp, lerp, smootherStep, smoothStep } from "@/shared/math/interpolation";
import { portals } from "./portal-layout";

export const CYCLE_SECONDS = 12;
/** Instante do ciclo mostrado, parado, para quem prefere menos movimento. */
export const STILL_SECOND = 7.2;
const BUILD_SECOND = 4.3;
const PACKAGE_SECOND = 6.6;
const portalCrossings = [1.9, BUILD_SECOND, PACKAGE_SECOND, 8.5];

/** Onde o pacote está em cada instante. Ele para um pouco dentro de cada portal. */
const route: readonly (readonly [second: number, x: number])[] = [
  [0, -1.22],
  [1.5, portals[0].x],
  [2.4, portals[0].x + 0.02],
  [3.9, portals[1].x],
  [4.7, portals[1].x + 0.02],
  [6.2, portals[2].x],
  [7, portals[2].x + 0.02],
  [8.4, portals[3].x],
];

export type PackageForm = "source" | "build" | "container";

function getPulse(second: number, peak: number, sharpness: number): number {
  return Math.exp(-(((second - peak) * sharpness) ** 2));
}

export function getPackagePosition(second: number): number {
  const next = route.findIndex(([start]) => second < start);
  if (next < 1) return route[route.length - 1][1];
  const [startSecond, startX] = route[next - 1];
  const [endSecond, endX] = route[next];
  return lerp(startX, endX, smoothStep((second - startSecond) / (endSecond - startSecond)));
}

export function getPackageForm(second: number): PackageForm {
  if (second < BUILD_SECOND) return "source";
  return second < PACKAGE_SECOND ? "build" : "container";
}

/** De 0, no portal, a 1, dentro da nuvem. */
export function getLiftProgress(second: number): number {
  return smootherStep((second - 8.6) / 1.5);
}

export function getPackageScale(second: number): number {
  const arrival = smoothStep(second / 0.5);
  const delivery = 1 - smoothStep((second - 9.75) / 0.4);
  return (arrival * delivery + 0.001) * (1 - getLiftProgress(second) * 0.42);
}

/** Aperto do pacote quando ele muda de forma. */
export function getTransformationSqueeze(second: number): number {
  return getPulse(second, BUILD_SECOND, 4) + getPulse(second, PACKAGE_SECOND, 4);
}

export function getContainerGrowth(second: number): number {
  return 1 - Math.exp(-Math.max(second - PACKAGE_SECOND, 0) * 5);
}

export function getSecondsSinceCrossing(second: number, portalIndex: number): number {
  return second - portalCrossings[portalIndex];
}

export function getLaunchBeamStrength(second: number): number {
  return Math.sin(Math.PI * clamp((second - 8.5) / 1.8));
}

export function getDeliveryGlow(second: number): number {
  return getPulse(second, 10, 1.5);
}

export function getOnlineBadgePresence(second: number): number {
  return smoothStep((second - 9.9) / 0.35) * (1 - smoothStep((second - 11.6) / 0.35));
}
