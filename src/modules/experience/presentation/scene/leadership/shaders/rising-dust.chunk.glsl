void moveGrain(vec3 k, inout vec3 p, inout float o) {
  float w = k.x * 6.283 + uTime * 0.35,
    l = fract(uTime * (0.08 + 0.1 * k.y) + k.z),
    R = 0.1 + 0.13 * k.y;
  p = vec3(cos(w) * R, -0.26 + l * 0.66, sin(w) * R);
  o = smoothstep(0.0, 0.12, l) * (1.0 - l);
}
