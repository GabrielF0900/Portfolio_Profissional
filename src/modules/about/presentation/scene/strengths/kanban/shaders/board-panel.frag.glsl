varying vec2 vUv;
uniform sampler2D uPanelMap;
uniform vec3 uAccent;
uniform vec2 uSize;
uniform float uOpacity, uDone, uHighlight, uProgress, uTime;
float roundedBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
void main() {
  vec4 c = texture2D(uPanelMap, vUv, -0.8);
  vec3 k = c.rgb;
  vec2 p = (vUv - 0.5) * uSize;
  /* reflexo que atravessa o vidro */
  float br = pow(
    max(0.0, 1.0 - abs(vUv.x + vUv.y * 0.35 - fract(uTime * 0.13) * 3.2 + 0.8) * 5.0),
    2.0
  );
  k += vec3(0.45, 0.65, 1.0) * br * 0.3 + uAccent * uHighlight * 0.24;
  /* luz da cor do painel que da a volta na borda */
  float b = roundedBox(p, uSize * 0.5 - 0.012, 0.045),
    s = fract(atan(p.y, p.x) / 6.28318 - uTime * 0.08 + uAccent.r * 0.37);
  k += (uAccent * 0.8 + 0.25) * exp(-abs(b) * 90.0) * (exp(-s * 5.0) * smoothstep(0.0, 0.05, s) * 1.35 + uHighlight);
  #ifdef IS_CARD
  /* barra de progresso, com um brilho que corre enquanto o trabalho anda */
  float bar = roundedBox(p - vec2(-0.075, -0.142), vec2(0.236, 0.017), 0.017),
    x = (p.x + 0.311) / 0.472;
  k = mix(k, vec3(0.02, 0.06, 0.24), smoothstep(0.003, -0.003, bar) * 0.9);
  vec3 fillColor = mix(uAccent, vec3(0.32, 0.95, 0.67), uDone);
  fillColor += exp(-pow((x - fract(uTime * 0.45) * 1.5) * 7.0, 2.0)) * 0.55 * (1.0 - uDone);
  k = mix(k, fillColor, smoothstep(0.003, -0.003, bar) * smoothstep(0.012, 0.0, x - uProgress));
  k +=
    uAccent *
    exp(-pow((x - uProgress) * 26.0, 2.0)) *
    exp(-pow((p.y + 0.142) * 38.0, 2.0)) *
    step(0.01, uProgress) *
    (1.0 - uDone);
  if (uDone > 0.001) {
    vec2 q = (vUv - vec2(0.87, 0.21)) * vec2(1.7, 1.0);
    float d = length(q);
    k += vec3(0.2, 1.0, 0.6) * exp(-d * d * 55.0) * 0.4 * uDone;
    k = mix(k, vec3(0.32, 0.97, 0.67), smoothstep(0.125, 0.115, d) * uDone);
    vec2 p1 = vec2(-0.052, 0.0),
      p2 = vec2(-0.014, -0.042),
      p3 = vec2(0.06, 0.048);
    float e1 = clamp(dot(q - p1, p2 - p1) / dot(p2 - p1, p2 - p1), 0.0, 1.0),
      e2 = clamp(dot(q - p2, p3 - p2) / dot(p3 - p2, p3 - p2), 0.0, 1.0);
    float dd = min(
      length(q - mix(p1, p2, e1)),
      length(q - mix(p2, p3, e2 * smoothstep(0.4, 1.0, uDone)))
    );
    k = mix(k, vec3(0.01, 0.08, 0.1), smoothstep(0.017, 0.011, dd) * uDone);
  }
  #endif
  gl_FragColor = vec4(k, c.a * uOpacity);
}
