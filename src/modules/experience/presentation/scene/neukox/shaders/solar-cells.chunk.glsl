uniform float uTime;
/* grade das celulas e o reflexo do Sol que passa por elas */
vec3 getSurfaceGlow(vec3 o, vec3 k) {
  if (k.b < 0.4 || k.r > 0.3) return vec3(0.0);
  vec2 c = abs(fract(o.xy * vec2(34.0, 30.0)) - 0.5);
  float grid = smoothstep(0.4, 0.47, max(c.x, c.y));
  float shine = exp(-pow(fract(o.x * 0.9 + o.y * 0.5 - uTime * 0.12) * 5.0 - 2.5, 2.0));
  return vec3(0.35, 0.62, 1.0) * grid * 0.55 + vec3(0.2, 0.42, 1.0) * shine * 0.7;
}
