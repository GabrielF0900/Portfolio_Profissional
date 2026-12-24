vec3 getRingColor(float s, float n, float f) {
  return vec3(0.45, 0.7, 1.0) * (0.4 + exp(-s * 7.0) * smoothstep(0.0, 0.05, s) * 2.0);
}
