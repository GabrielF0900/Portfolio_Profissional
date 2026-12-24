void moveGrain(vec3 k, inout vec3 p, inout float o) {
  float l = fract(uTime * (0.09 + 0.1 * k.y) + k.z);
  p = vec3(0.84 + (k.x - 0.5) * 0.62, 0.38 - l * 0.22, (k.y - 0.5) * 0.1);
  o = (1.0 - l) * smoothstep(0.0, 0.2, l) * 0.8;
}
