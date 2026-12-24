float getRestingLight(float x) {
  return 0.42 * step(0.5, fract(x * 9.0 - uTime * 0.4));
}
