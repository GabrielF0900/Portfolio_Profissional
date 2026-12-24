void moveGrain(vec3 k, inout vec3 p, inout float o) {
  float l = fract(k.z + uTime * (0.08 + 0.06 * k.y));
  p = vec3(mix(-0.1, 0.02, l), 0.06 + sin(l * 3.14) * 0.1 * (k.x - 0.5) * 4.0, -0.05 + 0.1 * k.y);
  o = sin(l * 3.14);
}
