float getLight(vec2 q, float d) {
  float o = 0.0;
  float an = atan(q.y, q.x) / 6.28318,
    s = fract(an * 2.0 + uTime * 0.18);
  float w = fract(uTime * 0.28);
  o =
    exp(-pow((d - 0.8) * 26.0, 2.0)) * exp(-s * 4.0) * 1.4 +
    exp(-pow((d - w) * 14.0, 2.0)) * (1.0 - w) * 0.7 +
    exp(-d * d * 5.0) * 0.28;
  o *= smoothstep(1.0, 0.92, d);
  return o;
}
