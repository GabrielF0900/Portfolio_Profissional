float getLight(vec2 q, float d) {
  float o = 0.0;
  o = pow(vUv.x, 2.5) * exp(-q.y * q.y * 5.0);
  return o;
}
