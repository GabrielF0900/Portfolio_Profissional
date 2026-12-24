varying vec4 c;
void main() {
  float t = position.x,
    k = position.y - 0.5,
    env,
    a;
  vec3 p = spiralPoint(t, k, env, a);
  float ap = smoothstep(t, t + 0.2, uGrowth * 1.25);
  p *= mix(0.4, 1.0, ap);
  float pf = 0.5 + 0.5 * smoothstep(-1.0, 1.0, p.z);
  float pul = 0.55 + 0.25 * sin(t * 10.0 - uTime * 1.9) + lightPulse(t) * 0.75;
  c = vec4(
    spiralColor(t, k) + lightPulse(t) * 0.18,
    (0.36 + uVoice * 0.34) * env * pf * ap * pul * uOpacity * (1.15 - abs(k))
  );
  gl_Position = projectionMatrix * vec4(uCenter + p * uRadius * (1.0 + uVoice * 0.06), 1.0);
}
