vec3 getTubeColor(float pl, float pu, float ca, float n2, float f) {
  /* miolo branco e bordas azuis, para o feixe ter volume */
  vec3 glow = mix(vec3(0.05, 0.42, 1.0), vec3(0.3, 0.85, 1.0), pl);
  vec3 core = vec3(0.85, 0.96, 1.0) * (0.34 + 0.6 * pl + 1.4 * pu);
  return glow * 0.8 + core * pow(f, 3.2) + vec3(1.0, 0.8, 0.55) * ca * 2.0;
}
