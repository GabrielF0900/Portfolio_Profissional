/* anel de luz em volta do icone, com um brilho que da a volta */
float getLight(vec2 q, float d) {
  float ring = exp(-pow((d - 0.6) * 52.0, 2.0));
  float angle = atan(q.y, q.x);
  float sweep = pow(0.5 + 0.5 * cos(angle - uTime * 0.9), 6.0);
  float o =
    smoothstep(0.6, 0.585, d) * 0.07 +
    ring * (1.0 + 0.8 * sweep + 1.2 * uPulse) +
    exp(-pow((d - 0.6) * 11.0, 2.0)) * (0.2 + uPulse * 0.6) +
    exp(-d * d * 8.0) * (0.12 + uPulse * 0.3);
  return o * smoothstep(1.0, 0.85, d);
}
