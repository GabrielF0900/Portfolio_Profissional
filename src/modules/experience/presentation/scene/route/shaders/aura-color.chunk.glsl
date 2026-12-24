vec3 getTubeColor(float pl, float pu, float ca, float n2, float f) {
  vec3 plasma = mix(vec3(0.05, 0.2, 1.0), vec3(0.12, 0.78, 1.0), pl);
  return (plasma * (0.24 + 0.8 * pl * pl) +
    vec3(0.62, 0.18, 1.0) * smoothstep(0.5, 0.85, n2) * 0.48 +
    vec3(0.6, 0.86, 1.0) * pu * 0.5 +
    vec3(1.0, 0.7, 0.4) * ca) *
  pow(f, 2.2);
}
