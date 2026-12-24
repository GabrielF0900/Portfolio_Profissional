import type { AnimalShape } from "./animal-geometry";

export const dolphinShape: AnimalShape = {
  body: [
    [-0.46, 0.012, 0.01, 0],
    [-0.4, 0.022, 0.014, 0],
    [-0.25, 0.05, 0.034, 0.004],
    [-0.05, 0.086, 0.07, 0.006],
    [0.12, 0.095, 0.082, 0.004],
    [0.28, 0.08, 0.072, 0.002],
    [0.37, 0.062, 0.054, 0],
    [0.405, 0.034, 0.03, -0.012],
    [0.45, 0.02, 0.018, -0.018],
    [0.495, 0.01, 0.011, -0.02],
    [0.5, 0.001, 0.001, -0.02],
  ],
  fins: [
    { root: [0.05, 0.085, 0], length: 0.105, width: 0.13, direction: [1, 0], sweep: 0.1, thickness: 0.01, thicknessAxis: 2 },
    { root: [0.24, -0.045, 0.055], length: 0.15, width: 0.075, direction: [-0.55, 0.75], sweep: 0.09, thickness: 0.007, thicknessAxis: 1 },
    { root: [0.24, -0.045, -0.055], length: 0.15, width: 0.075, direction: [-0.55, -0.75], sweep: 0.09, thickness: 0.007, thicknessAxis: 1 },
    { root: [-0.405, 0, 0], length: 0.135, width: 0.075, direction: [0, 1], sweep: 0.085, thickness: 0.008, thicknessAxis: 1 },
    { root: [-0.405, 0, 0], length: 0.135, width: 0.075, direction: [0, -1], sweep: 0.085, thickness: 0.008, thicknessAxis: 1 },
  ],
  getColor([, y], isFin) {
    if (isFin) return [0.17, 0.2, 0.25];
    if (y > 0.02) return [0.19, 0.22, 0.28];
    return y > -0.035 ? [0.36, 0.4, 0.46] : [0.78, 0.74, 0.74];
  },
};

export const humpbackWhaleShape: AnimalShape = {
  body: [
    [-0.46, 0.02, 0.016, 0],
    [-0.36, 0.04, 0.03, 0],
    [-0.18, 0.08, 0.075, 0],
    [0.02, 0.128, 0.125, -0.006],
    [0.2, 0.14, 0.135, -0.012],
    [0.34, 0.112, 0.112, -0.012],
    [0.44, 0.066, 0.074, -0.004],
    [0.49, 0.028, 0.04, 0.004],
    [0.5, 0.001, 0.001, 0.004],
  ],
  fins: [
    { root: [-0.12, 0.092, 0], length: 0.035, width: 0.1, direction: [1, 0], sweep: 0.05, thickness: 0.012, thicknessAxis: 2 },
    { root: [0.22, -0.06, 0.11], length: 0.3, width: 0.085, direction: [-0.35, 0.93], sweep: 0.11, thickness: 0.012, thicknessAxis: 1 },
    { root: [0.22, -0.06, -0.11], length: 0.3, width: 0.085, direction: [-0.35, -0.93], sweep: 0.11, thickness: 0.012, thicknessAxis: 1 },
    { root: [-0.42, 0, 0], length: 0.19, width: 0.1, direction: [0.05, 1], sweep: 0.06, thickness: 0.01, thicknessAxis: 1 },
    { root: [-0.42, 0, 0], length: 0.19, width: 0.1, direction: [0.05, -1], sweep: 0.06, thickness: 0.01, thicknessAxis: 1 },
  ],
  getColor([x, y, z], isFin) {
    if (isFin) {
      const isPectoralTip = Math.abs(z) > 0.18 && x > -0.2;
      return isPectoralTip ? [0.62, 0.64, 0.66] : [0.09, 0.11, 0.15];
    }
    const isThroat = y < -0.045 && x > -0.02;
    if (!isThroat) return [0.085, 0.105, 0.145];
    /* sulcos da garganta, típicos da jubarte */
    return Math.sin(z * 150) > 0.1 ? [0.6, 0.6, 0.62] : [0.26, 0.28, 0.32];
  },
};
