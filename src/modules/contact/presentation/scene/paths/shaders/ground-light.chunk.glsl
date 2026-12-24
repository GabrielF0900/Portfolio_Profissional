float getLight(vec2 q, float d) {
  float wave = fract(uTime * 0.35);
  float ring = exp(-pow((d - wave * 0.9) * 16.0, 2.0)) * (1.0 - wave) * smoothstep(0.0, 0.15, wave);
  return (exp(-d * d * 26.0) * 1.3 + ring * 0.9) * smoothstep(1.0, 0.8, d);
}
