uniform float uTime;
vec3 getSurfaceGlow(vec3 o, vec3 k) {
  float y = o.y;
  return vec3(0.3, 0.75, 1.0) *
  (exp(-pow((fract(y * 0.9 - uTime * 0.3) - 0.5) * 9.0, 2.0)) * 0.55 +
    smoothstep(0.94, 1.0, y) * 0.7);
}
