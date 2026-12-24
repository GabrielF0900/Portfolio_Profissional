/* clareia sem estourar e devolve a cor que o clareamento apaga */
vec3 toneMap(vec3 c) {
  c = pow(1.0 - exp(-c * 1.6), vec3(0.74));
  return clamp(mix(vec3(dot(c, vec3(0.3, 0.59, 0.11))), c, 1.22), 0.0, 1.0);
}
