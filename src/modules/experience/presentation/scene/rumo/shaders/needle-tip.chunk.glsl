float getLight(vec2 q, float d) {
  float o = 0.0;
  o = (exp(-d * d * 10.0) * 0.7 + exp(-d * d * 90.0) * 1.2) * (0.8 + 0.2 * sin(uTime * 3.0));
  return o;
}
