vec3 getRingColor(float s, float n, float f) {
  return (vec3(0.12, 0.34, 1.0) * 0.28 * n + vec3(0.5, 0.7, 1.0) * exp(-s * 9.0) * 0.5) *
  pow(f, 3.0);
}
