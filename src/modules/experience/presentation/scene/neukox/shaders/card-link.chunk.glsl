float getLight(vec2 q, float d) {
  float o = 0.0;
  float s = fract(vUv.x * 2.0 - uTime * 0.55);
  o =
    exp(-q.y * q.y * 90.0) * (0.55 + 0.25 * sin(uTime * 3.0)) +
    exp(-q.y * q.y * 7.0) * exp(-pow((s - 0.5) * 9.0, 2.0)) * 1.3 +
    exp(-q.y * q.y * 14.0) * 0.22;
  return o;
}
