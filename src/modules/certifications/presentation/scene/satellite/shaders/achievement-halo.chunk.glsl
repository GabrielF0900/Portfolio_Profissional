float getLight(vec2 q, float d) {
  float o = 0.0;
  float an = atan(q.y, q.x) / 6.28318;
  float ra =
    pow(0.5 + 0.5 * sin(an * 75.4 + sin(uTime * 0.3) * 2.0), 3.0) * 0.5 +
    pow(0.5 + 0.5 * sin(an * 43.98 - uTime * 0.35), 4.0) * 0.5;
  o = exp(-d * d * 4.2) * 0.55 + ra * exp(-d * 3.2) * smoothstep(0.25, 0.5, d) * 1.1;
  float s1 = fract(an * 2.0 - uTime * 0.11);
  float s2 = fract(-an * 3.0 - uTime * 0.07);
  o +=
    exp(-pow((d - 0.74) * 42.0, 2.0)) * (exp(-s1 * 4.5) * smoothstep(0.0, 0.05, s1) * 1.5 + 0.12) +
    exp(-pow((d - 0.82) * 60.0, 2.0)) * (exp(-s2 * 7.0) * smoothstep(0.0, 0.05, s2) * 1.1 + 0.08);
  o *= smoothstep(1.0, 0.86, d);
  return o;
}
