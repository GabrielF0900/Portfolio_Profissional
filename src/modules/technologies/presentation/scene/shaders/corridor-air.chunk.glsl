/* ar azulado que separa o que esta perto do que esta longe */
vec3 addAir(vec3 c, float d) {
  return mix(c, vec3(0.012, 0.046, 0.135), 1.0 - exp(-d * d * 0.0010));
}
