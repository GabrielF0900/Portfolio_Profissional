float getLight(vec2 q, float d) {
  float o = 0.0;
  o =
    exp(-d * d * 48.0) * (2.0 + uPulse * 2.0) +
    exp(-d * d * 7.0) * (0.5 + uPulse) +
    exp(-pow((d - 0.55 - 0.1 * uPulse) * 16.0, 2.0)) * uPulse * 1.2;
  o *= smoothstep(1.0, 0.75, d);
  return o;
}
