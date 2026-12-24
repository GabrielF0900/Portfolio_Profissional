float getLight(vec2 q, float d) {
  float o = 0.0;
  float t = 0.75 + 0.25 * sin(uTime * 1.9);
  o = exp(-d * d * 16.0) * t * 0.75;
  for (int i = 0; i < 2; i++) {
    float w = fract(uTime * 0.22 + float(i) * 0.5);
    o += exp(-pow((d - w) * 20.0, 2.0)) * (1.0 - w) * 0.3;
  }
  o +=
    (exp(-abs(q.y) * 46.0) * exp(-abs(q.x) * 3.6) + exp(-abs(q.x) * 46.0) * exp(-abs(q.y) * 5.0) * 0.6) *
    t *
    0.7;
  o *= smoothstep(1.0, 0.8, d);
  return o;
}
