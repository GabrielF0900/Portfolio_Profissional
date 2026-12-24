void moveGrain(vec3 k, inout vec3 p, inout float o) {
  float w = k.x * 6.283 + uTime * (0.5 + 0.7 * k.y),
    l = fract(uTime * (0.1 + 0.15 * k.y) + k.z),
    R = 0.19 + l * 0.13;
  p = vec3(cos(w) * R, sin(w) * R, (k.y - 0.5) * 0.1 * l);
  o = (1.0 - l) * smoothstep(0.0, 0.1, l);
}
