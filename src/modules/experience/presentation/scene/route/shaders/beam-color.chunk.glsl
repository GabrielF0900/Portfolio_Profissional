vec3 getTubeColor(float pl, float pu, float ca, float n2, float f) {
  return mix(vec3(0.3, 0.62, 1.0), vec3(0.9, 0.97, 1.0), pl) * (0.95 + pl * 0.75 + pu * 1.8) +
  vec3(1.0, 0.8, 0.55) * ca * 2.0;
}
