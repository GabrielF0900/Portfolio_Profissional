uniform float uTime, uFormation, uPixelScale, uBlink, uPupil, uScan;
uniform vec2 uGaze;
float eyelid(float x, float s) {
  float m = max(1.0 - x * x / 1.21, 0.0);
  return s > 0.0
    ? mix(0.6, -0.2, uBlink) * pow(m, 0.72) + 0.02 * sin(x * 4.0 + uTime * 0.7) * m
    : -mix(0.46, 0.24, uBlink) * pow(m, 0.86);
}
float insideEye(vec2 p) {
  return smoothstep(0.0, 0.045, eyelid(p.x, 1.0) - p.y) *
  smoothstep(0.0, 0.045, p.y - eyelid(p.x, -1.0));
}
