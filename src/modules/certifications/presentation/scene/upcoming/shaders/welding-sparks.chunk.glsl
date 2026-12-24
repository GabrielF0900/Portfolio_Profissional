void moveGrain(vec3 k, inout vec3 p, inout float o) {
  float l = fract(k.z + uTime * (0.5 + 0.5 * k.y)),
    an = (k.x - 0.5) * 4.0;
  p = vec3(sin(an) * l * 0.16, cos(an) * l * 0.06 - l * l * 0.24, 0.04);
  o = (1.0 - l) * (1.0 - l);
}
