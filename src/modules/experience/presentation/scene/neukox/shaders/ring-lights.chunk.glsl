float getLight(vec2 q, float d) {
  float o = 0.0;
  float r = d * 0.46,
    an = atan(q.y, q.x) / 6.28318;
  float s1 = fract(an * 2.0 - uTime * 0.1),
    s2 = fract(-an * 3.0 - uTime * 0.07);
  o =
    exp(-pow((r - 0.362) * 62.0, 2.0)) * (exp(-s1 * 7.0) * 1.1 + 0.1) +
    exp(-pow((r - 0.215) * 90.0, 2.0)) * exp(-s2 * 6.0) * 0.8;
  return o;
}
