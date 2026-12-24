float getLight(vec2 q, float d) {
  float o = 0.0;
  o = exp(-q.x * q.x * 4.0 - q.y * q.y * 5.0) * 0.42 * smoothstep(1.0, 0.6, d);
  return o;
}
