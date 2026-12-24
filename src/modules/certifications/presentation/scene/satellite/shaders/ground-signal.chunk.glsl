float getLight(vec2 q, float d) {
  float o = 0.0;
  float w = 0.05 + 0.95 * (1.0 - vUv.y);
  float e = smoothstep(w, w * 0.3, abs(q.x));
  float t = pow(0.5 + 0.5 * sin(vUv.y * 30.0 + uTime * 3.4), 8.0);
  o = e * (0.1 + t * 0.55) * pow(vUv.y, 1.3) * smoothstep(1.0, 0.92, vUv.y);
  return o;
}
