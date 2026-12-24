float getRestingLight(float x) {
  return 0.5 * (0.62 + 0.38 * sin(x * 40.0 - uTime * 4.0));
}
