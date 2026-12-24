uniform float uLitFraction, uActiveFraction;
float getRouteVisibility(float t) {
  return smoothstep(uLitFraction + 0.002, uLitFraction - 0.02, t) *
  mix(
    1.0,
    0.02,
    smoothstep(uActiveFraction - 0.062, uActiveFraction - 0.105, t) * step(0.001, uActiveFraction)
  );
}
