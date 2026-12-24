float getLight(vec2 q, float d) {
  float o = 0.0;
  float l = floor(vUv.y * 7.0),
    f = fract(vUv.y * 7.0) - 0.5;
  float s = fract(vUv.x + uTime * (0.55 + 0.25 * sin(l * 2.4)) + l * 0.37);
  o =
    exp(-f * f * 70.0) *
    pow(1.0 - s, 3.0) *
    smoothstep(0.0, 0.5, vUv.x) *
    smoothstep(1.0, 0.85, vUv.x) *
    0.85;
  return o;
}
