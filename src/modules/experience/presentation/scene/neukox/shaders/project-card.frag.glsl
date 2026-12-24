varying vec2 vUv;
uniform sampler2D uCardMap;
uniform float uOpacity, uPresence, uHighlight, uIndex;
void main() {
  vec4 z = texture2D(uCardMap, vUv, -0.8);
  vec2 P = vec2(vUv.x * 640.0, (1.0 - vUv.y) * 500.0);
  vec3 k = drawScreen(z.rgb, P);
  float b = roundedBox(P, vec2(320.0, 250.0), vec2(312.0, 242.0), 36.0),
    an = atan(P.y - 250.0, P.x - 320.0) / 6.28318,
    s1 = fract(an - uTime * 0.09 + uIndex * 0.33);
  k += vec3(0.55, 0.85, 1.0) * exp(-abs(b) * 0.16) * (0.28 + exp(-s1 * 5.0) * 1.3 + uHighlight * 0.8);
  k +=
    vec3(0.3, 0.52, 1.0) *
    fill(b) *
    (exp(
      -pow((P.x + P.y * 0.45 - mod(uTime * 150.0 + uIndex * 300.0, 2600.0) + 300.0) / 60.0, 2.0)
    ) *
      0.26 +
      uHighlight * 0.1);
  gl_FragColor = vec4(k, z.a * uOpacity * uPresence);
}
