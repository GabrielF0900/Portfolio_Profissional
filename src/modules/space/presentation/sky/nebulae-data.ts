export interface Nebula {
  /** Direção em graus, contada a partir de Andrômeda. */
  yaw: number;
  pitch: number;
  aperture: number;
  innerColor: [number, number, number];
  outerColor: [number, number, number];
  strength: number;
  seed: number;
}

export const nebulaeData: readonly Nebula[] = [
  { yaw: 31, pitch: -15, aperture: 0.36, innerColor: [1, 0.56, 0.62], outerColor: [0.34, 0.15, 0.74], strength: 0.85, seed: 1.7 },
  { yaw: -33, pitch: -6, aperture: 0.33, innerColor: [0.36, 0.78, 1], outerColor: [0.1, 0.2, 0.72], strength: 0.8, seed: 5.2 },
  { yaw: 6, pitch: -41, aperture: 0.36, innerColor: [0.55, 0.62, 1], outerColor: [0.36, 0.12, 0.6], strength: 0.7, seed: 9.1 },
  { yaw: 78, pitch: 14, aperture: 0.46, innerColor: [1, 0.6, 0.48], outerColor: [0.58, 0.16, 0.52], strength: 1, seed: 13.4 },
  { yaw: -88, pitch: 20, aperture: 0.46, innerColor: [0.4, 0.92, 0.95], outerColor: [0.1, 0.26, 0.78], strength: 1, seed: 17.9 },
  { yaw: 138, pitch: -12, aperture: 0.5, innerColor: [1, 0.5, 0.46], outerColor: [0.38, 0.16, 0.76], strength: 1, seed: 23.3 },
  { yaw: -146, pitch: 8, aperture: 0.46, innerColor: [0.58, 0.74, 1], outerColor: [0.16, 0.18, 0.76], strength: 1, seed: 29.6 },
  { yaw: 20, pitch: 70, aperture: 0.44, innerColor: [0.95, 0.62, 0.5], outerColor: [0.3, 0.18, 0.7], strength: 0.8, seed: 33.1 },
  { yaw: 40, pitch: -78, aperture: 0.46, innerColor: [0.45, 0.8, 1], outerColor: [0.12, 0.2, 0.7], strength: 0.8, seed: 39.7 },
];
