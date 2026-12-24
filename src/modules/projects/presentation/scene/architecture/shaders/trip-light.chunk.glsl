float getLight(vec2 q, float d) {
  float o = 0.0;
  o = exp(-d * d * 42.0) * 2.6 + exp(-d * d * 7.0) * 0.75;
  o *= smoothstep(1.0, 0.7, d);
  return o;
}
