float getLight(vec2 q, float d) {
  float o = 0.0;
  o =
    (exp(-d * d * 12.0) * 0.5 + exp(-d * d * 110.0) * 1.5) *
    pow(0.5 + 0.5 * sin(uTime * 2.4 + uPulse), 6.0);
  return o;
}
