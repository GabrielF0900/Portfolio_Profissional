float getLight(vec2 q, float d) {
  float o = 0.0;
  float an = atan(q.y, q.x);
  o =
    (exp(-d * d * 16.0) * 0.8 +
      exp(-d * d * 150.0) * 2.0 +
      pow(abs(sin(an * 3.0 + uTime * 9.0)), 18.0) * exp(-d * 4.5) * 0.9) *
    (0.7 + 0.3 * sin(uTime * 31.0)) *
    smoothstep(1.0, 0.7, d);
  return o;
}
