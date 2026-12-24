float getLight(vec2 q, float d) {
  float o = 0.0;
  float an = atan(q.y, q.x);
  o =
    exp(-pow((d - 0.72) * 46.0, 2.0)) * 0.9 +
    exp(-pow((d - 0.8) * 60.0, 2.0)) * 0.7 * step(0.35, fract(an * 2.546 + uTime * 0.12)) +
    exp(-d * d * 4.5) * 0.3;
  o *= smoothstep(1.0, 0.86, d);
  return o;
}
