void moveGrain(vec3 k, inout vec3 p, inout float o) {
  float w = k.x * 6.283 + uTime * (0.05 + 0.06 * k.y),
    R = 0.55 + 0.75 * k.z;
  p = vec3(cos(w) * R, 0.06 + sin(w) * R * 0.42, -sin(w) * 0.3);
  o = 0.3 + 0.7 * pow(0.5 + 0.5 * sin(uTime * 1.6 + k.x * 70.0), 4.0);
}
