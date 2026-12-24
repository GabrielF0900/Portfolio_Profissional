float getLight(vec2 q, float d) {
  float o = 0.0;
  o = exp(-d * d * 9.0) * 0.8 + exp(-d * d * 70.0) * 1.4;
  return o;
}
