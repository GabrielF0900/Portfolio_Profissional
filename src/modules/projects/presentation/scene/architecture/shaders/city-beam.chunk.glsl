float getLight(vec2 q, float d) {
  float o = 0.0;
  float w = 0.1 + 0.9 * vUv.y;
  float e = smoothstep(w, w * 0.2, abs(q.x));
  o =
    e *
    (0.12 + 0.3 * pow(0.5 + 0.5 * sin(vUv.y * 26.0 + uTime * 3.0), 8.0)) *
    pow(vUv.y, 1.5) *
    smoothstep(1.0, 0.86, vUv.y);
  return o;
}
