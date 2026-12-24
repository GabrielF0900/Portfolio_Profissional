float getLight(vec2 q, float d) {
  float o = 0.0;
  o = exp(-d * d * 3.2) * (0.34 + 0.05 * sin(uTime * 1.3)) * smoothstep(1.0, 0.7, d);
  return o;
}
