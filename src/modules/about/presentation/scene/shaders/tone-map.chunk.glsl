vec3 toneMap(vec3 c) {
  return pow(1.0 - exp(-c * 1.5), vec3(0.72));
}
