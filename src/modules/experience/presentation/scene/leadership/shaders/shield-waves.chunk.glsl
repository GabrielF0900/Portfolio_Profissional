float getLight(vec2 q, float d) {
  float o = 0.0;
  for (int i = 0; i < 2; i++) {
    float w = fract(uTime * 0.17 + float(i) * 0.5);
    vec2 z = q * vec2(1.12, 1.0);
    float e = max(abs(z.x) * 0.92 + max(-z.y, 0.0) * 0.55, abs(z.y) * 0.94);
    o += exp(-pow((mix(d, e, 0.55) - (0.42 + w * 0.5)) * 30.0, 2.0)) * (1.0 - w) * w * 2.6;
  }
  o *= smoothstep(1.0, 0.85, d);
  return o;
}
