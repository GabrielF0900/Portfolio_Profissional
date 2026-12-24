/* claridade da cor da area atras do rack */
float getLight(vec2 q, float d) {
  return (exp(-d * d * 4.5) * 0.42 + exp(-d * d * 1.8) * 0.08) * smoothstep(1.0, 0.7, d);
}
