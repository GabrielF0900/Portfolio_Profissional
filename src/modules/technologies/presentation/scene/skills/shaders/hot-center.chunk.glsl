/* miolo branco e quente, com raios que giram devagar */
float getLight(vec2 q, float d) {
  float angle = atan(q.y, q.x);
  float rays =
    pow(0.5 + 0.5 * sin(angle * 7.0 + uTime * 0.6 + sin(angle * 3.0 - uTime * 0.9) * 1.7), 5.0) +
    pow(0.5 + 0.5 * sin(angle * 5.0 - uTime * 0.8), 8.0) * 0.7;
  float o =
    exp(-d * d * 240.0) * (1.0 + 0.9 * uPulse) +
    exp(-d * d * 34.0) * (0.1 + 0.24 * uPulse) +
    rays * exp(-d * 5.4) * (0.16 + 0.3 * uPulse);
  return o * smoothstep(1.0, 0.6, d);
}
