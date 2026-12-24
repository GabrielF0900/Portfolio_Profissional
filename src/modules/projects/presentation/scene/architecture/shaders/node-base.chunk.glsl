float getLight(vec2 q, float d) {
  float o = 0.0;
  float w = 1.0 - uPulse;
  o =
    exp(-pow((d - 0.5) * 22.0, 2.0)) * (0.38 + uPulse * 1.3) +
    exp(-d * d * 7.0) * (0.16 + uPulse * 0.75) +
    exp(-pow((d - 0.5 - 0.45 * w) * 20.0, 2.0)) * uPulse * step(0.01, uPulse) * 0.9;
  o *= smoothstep(1.0, 0.8, d);
  return o;
}
