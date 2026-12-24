varying vec4 c;
varying vec3 w;
void main() {
  float t = position.x,
    k = position.y - 0.5,
    env,
    a;
  vec3 p = spiralPoint(t, k, env, a);
  float ap = smoothstep(t, t + 0.2, uGrowth * 1.25);
  p *= mix(0.4, 1.0, ap);
  w = p;
  c = vec4(spiralColor(t, k), env * ap * uOpacity * (0.5 + lightPulse(t) * 0.7 + uVoice * 0.4));
  gl_Position = projectionMatrix * vec4(uCenter + p * uRadius * (1.0 + uVoice * 0.06), 1.0);
}
