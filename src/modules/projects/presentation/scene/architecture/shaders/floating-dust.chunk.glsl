void moveGrain(vec3 k, inout vec3 p, inout float o) {
  float w = k.x * 6.283 + uTime * (0.04 + 0.05 * k.y),
    R = 1.1 + 0.55 * k.z;
  p = vec3(cos(w) * R, -0.05 + sin(w) * R * 0.45 + (k.y - 0.5) * 0.3, -sin(w) * 0.6);
  o = 0.3 + 0.7 * pow(0.5 + 0.5 * sin(uTime * 1.5 + k.x * 70.0), 4.0);
}
