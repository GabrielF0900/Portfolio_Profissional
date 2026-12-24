float getLight(vec2 q, float d) {
  float light = exp(-d * d * 4.5) * (0.34 + 0.05 * sin(uTime * 1.3)) + uPulse * exp(-d * d * 3.0) * 0.5;
  return light * smoothstep(1.0, 0.6, d);
}
