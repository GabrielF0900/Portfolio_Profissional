void moveGrain(vec3 k, inout vec3 p, inout float o) {
  float w = k.x * 6.283 + uTime * (0.06 + 0.1 * k.y),
    R = 0.7 + 0.14 * k.z;
  p = vec3(cos(w) * R, sin(w) * R, (k.y - 0.5) * 0.16);
  o = 0.3 + 0.7 * pow(0.5 + 0.5 * sin(uTime * 1.7 + k.x * 80.0), 4.0);
}
