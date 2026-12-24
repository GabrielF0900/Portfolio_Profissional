vec3 getTubeColor(float pl, float pu, float ca, float n2, float f) {
  return (mix(vec3(0.1, 0.26, 1.0), vec3(0.22, 0.7, 1.0), pl) * (0.3 + 0.8 * pl * pl) +
    vec3(0.62, 0.3, 1.0) * smoothstep(0.55, 0.9, n2) * 0.28 +
    vec3(1.0, 0.62, 0.3) * pu * 0.5 +
    vec3(1.0, 0.7, 0.4) * ca) *
  pow(f, 2.6);
}
