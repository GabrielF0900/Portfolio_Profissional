float getLight(vec2 q, float d) {
  float o = 0.0;
  float e = exp(-q.x * q.x * 60.0) * 0.9 + exp(-q.x * q.x * 7.0) * 0.35;
  float t = pow(0.5 + 0.5 * sin(vUv.y * 16.0 - uTime * 9.0), 3.0);
  o = e * (0.45 + t * 0.75) * smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.7, vUv.y) * uPulse;
  return o;
}
