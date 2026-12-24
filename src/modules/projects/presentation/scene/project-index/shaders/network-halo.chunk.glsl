float getLight(vec2 q, float d) {
  float o = 0.0;
  o = exp(-d * d * 6.0) * 0.5 + exp(-pow((d - 0.62) * 30.0, 2.0)) * 0.1;
  o *= smoothstep(1.0, 0.8, d);
  return o;
}
