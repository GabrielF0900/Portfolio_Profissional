float getLight(vec2 q, float d) {
  float o = 0.0;
  float an = fract(atan(q.x, q.y) / 6.28318);
  float da = uPulse - an;
  o =
    smoothstep(0.6, 0.65, d) *
      smoothstep(0.8, 0.75, d) *
      step(an, uPulse) *
      (0.75 + 0.35 * sin(an * 60.0 - uTime * 5.0)) +
    step(an, uPulse) * smoothstep(0.62, 0.1, d) * 0.14 +
    smoothstep(0.8, 0.2, d) * step(0.0, da) * exp(-da * 16.0) * 0.75;
  return o;
}
