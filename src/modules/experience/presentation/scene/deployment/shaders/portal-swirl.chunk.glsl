float getLight(vec2 q, float d) {
  float o = 0.0;
  float an = atan(q.y, q.x),
    l = log(d + 0.06);
  float n = textureLod(
      uNoise,
      vec2(an / 6.28318 * 2.0 + l * 0.35 - uTime * 0.1, l * 0.45 + uTime * 0.16),
      1.0
    ).r,
    n2 = textureLod(uNoise, vec2(-an / 6.28318 * 3.0 + l * 0.6, l * 0.8 + uTime * 0.28), 1.0).b;
  float s = 0.5 + 0.5 * sin(an * 3.0 + l * 4.6 + uTime * 2.0 + n * 3.0);
  float e = smoothstep(0.02, 0.35, d);
  o =
    (pow(s, 2.2) * (0.25 + n * 1.1) * e + pow(n2, 4.0) * 0.7 * e + exp(-d * d * 22.0) * 0.45) *
      (0.55 + uPulse * 1.5) +
    pow(d, 6.0) * 1.05;
  o += exp(-pow((d - uRipple) * 9.0, 2.0)) * exp(-uRipple * 1.4) * 1.7;
  o *= smoothstep(1.0, 0.95, d);
  return o;
}
