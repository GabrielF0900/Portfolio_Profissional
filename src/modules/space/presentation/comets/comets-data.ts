export interface CometOrbit {
  semiMajorAxis: number;
  semiMinorAxis: number;
  centerOffset: number;
  tiltX: number;
  tiltZ: number;
  /** O sinal define o sentido da volta. */
  speed: number;
  phase: number;
  brightness: number;
  tailWidth: number;
}

/** Os primeiros da lista são os que aparecem em telas pequenas. */
export const cometOrbitsData: readonly CometOrbit[] = [
  { semiMajorAxis: 2.05, semiMinorAxis: 1.3, centerOffset: 0.55, tiltX: 0.95, tiltZ: 0.35, speed: 0.052, phase: 0.1, brightness: 1, tailWidth: 1 },
  { semiMajorAxis: 2.7, semiMinorAxis: 1.55, centerOffset: -0.7, tiltX: 0.55, tiltZ: -0.75, speed: -0.04, phase: 0.62, brightness: 0.85, tailWidth: 0.9 },
  { semiMajorAxis: 1.62, semiMinorAxis: 1.42, centerOffset: 0.12, tiltX: 1.2, tiltZ: -0.2, speed: 0.066, phase: 0.45, brightness: 0.8, tailWidth: 0.62 },
  { semiMajorAxis: 3.1, semiMinorAxis: 1.9, centerOffset: 0.9, tiltX: 0.75, tiltZ: 1.05, speed: 0.034, phase: 0.3, brightness: 0.8, tailWidth: 1.1 },
  { semiMajorAxis: 1.95, semiMinorAxis: 1.5, centerOffset: -0.35, tiltX: 1.35, tiltZ: 0.65, speed: -0.05, phase: 0.85, brightness: 0.75, tailWidth: 0.7 },
  { semiMajorAxis: 3.4, semiMinorAxis: 2.2, centerOffset: -1.1, tiltX: 1, tiltZ: -1.25, speed: 0.03, phase: 0.05, brightness: 0.7, tailWidth: 1.1 },
];
