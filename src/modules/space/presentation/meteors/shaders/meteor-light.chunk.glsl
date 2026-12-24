uniform float uTime, uProgress, uTrailId, uBrightness, uSeed;
float burnCurve(float x) {
  return smoothstep(0.0, 0.22, x) *
  (1.0 - smoothstep(0.86, 1.0, x)) *
  (0.75 + 0.5 * exp(-pow((x - 0.8) / 0.05, 2.0))) *
  (0.88 + 0.12 * sin(x * 90.0 + uSeed * 20.0));
}
