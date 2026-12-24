void moveGrain(vec3 k, inout vec3 p, inout float o) {
  float w = k.x * 6.283 + uTime * (0.1 + 0.12 * k.y),
    R = 0.44 + 0.2 * k.z;
  p = vec3(
    cos(w) * R,
    sin(w) * R * 0.62 + sin(uTime * 0.6 + k.x * 40.0) * 0.02,
    sin(w * 1.0) * R * 0.75
  );
  o = 0.35 + 0.65 * pow(0.5 + 0.5 * sin(uTime * 2.0 + k.x * 60.0), 3.0);
}
