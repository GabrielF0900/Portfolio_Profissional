float getLight(vec2 q, float d) {
  float o = 0.0;
  float w = 0.36 + 0.3 * vUv.y;
  float e = smoothstep(w, w * 0.45, abs(q.x));
  o =
    e * pow(1.0 - vUv.y, 1.7) * (0.46 + 0.12 * sin(uTime * 1.3 + q.x * 4.0)) +
    e * exp(-pow((vUv.y - fract(uTime * 0.16)) * 22.0, 2.0)) * (1.0 - vUv.y) * 0.6;
  return o;
}
