void moveGrain(vec3 k, inout vec3 p, inout float o) {
  float w = k.x * 6.283 + uTime * (0.05 + 0.09 * k.y),
    R = 0.62 + 0.55 * k.z;
  p = vec3(cos(w) * R, sin(w) * R * 0.55 + 0.06, sin(w * 2.0 + k.y * 6.0) * 0.25);
  o = 0.25 + 0.75 * pow(0.5 + 0.5 * sin(uTime * 1.6 + k.x * 70.0), 4.0);
}
