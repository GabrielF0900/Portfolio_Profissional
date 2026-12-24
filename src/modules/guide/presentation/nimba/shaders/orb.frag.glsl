varying vec2 vPoint;
uniform float uTime, uVoice, uOpacity;
void main() {
  float r = length(vPoint),
    a = atan(vPoint.y, vPoint.x);
  /* a superficie respira devagar, e ondula com a voz */
  float edge =
    0.86 +
    0.012 * sin(a * 3.0 + uTime * 0.9) +
    0.009 * sin(a * 5.0 - uTime * 1.3) +
    uVoice * (0.03 * sin(a * 4.0 - uTime * 5.0) + 0.018 * sin(a * 9.0 + uTime * 8.0));
  float d = r / edge,
    body = smoothstep(1.0, 0.975, d),
    z = sqrt(max(1.0 - d * d, 0.0));
  /* liquido em redemoinho: gira mais depressa perto do centro */
  float turn = (1.0 - d) * 2.8 - uTime * 0.32;
  vec2 p = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * vPoint * (1.5 - 0.35 * z);
  for (int i = 1; i <= 4; i++) {
    float k = float(i);
    p += 0.42 / k * sin(p.yx * (1.5 + k * 0.85) + uTime * vec2(0.42, -0.35) + k * 1.9);
  }
  float flow = 0.5 + 0.5 * sin(p.x * 2.4 + p.y * 1.5),
    veil = 0.5 + 0.5 * sin(p.y * 3.4 - p.x * 1.3 + 1.7),
    vein = pow(1.0 - abs(sin(p.x * 1.9 - p.y * 1.4 + uTime * 0.2)), 6.0);
  vec3 c = mix(vec3(0.015, 0.03, 0.2), vec3(0.03, 0.34, 0.95), flow * flow);
  c = mix(c, vec3(0.48, 0.16, 0.95), veil * veil * 0.62);
  c += vec3(0.4, 0.86, 1.0) * vein * (0.5 + 0.8 * uVoice);
  c += vec3(1.0, 0.62, 0.3) * pow(veil * flow, 5.0) * 0.9;
  c *= 0.45 + 0.75 * z;
  /* vidro: borda iridescente, janela de luz em cima e luz quente embaixo */
  float rim = pow(1.0 - z, 2.6);
  c += mix(vec3(0.3, 0.75, 1.0), vec3(0.8, 0.45, 1.0), 0.5 + 0.5 * sin(a + uTime * 0.4)) * rim * 0.95;
  vec2 light = (vPoint / edge - vec2(-0.36, 0.5)) * mat2(0.8, 0.6, -0.6, 0.8) * vec2(1.0, 2.1);
  c += vec3(0.9, 0.96, 1.0) * exp(-dot(light, light) * 15.0) * 0.7;
  c += vec3(1.0, 0.6, 0.3) * rim * smoothstep(0.2, 1.0, -vPoint.y) * 0.45;
  float aura = exp(-max(d - 1.0, 0.0) * 26.0) * (1.0 - body) * (0.3 + 0.4 * uVoice);
  /* cor ja multiplicada pela opacidade: o corpo cobre o fundo, e a aura so ilumina */
  gl_FragColor = vec4(
    (c * body + vec3(0.26, 0.55, 1.0) * aura) * uOpacity,
    body * 0.9 * uOpacity
  );
}
