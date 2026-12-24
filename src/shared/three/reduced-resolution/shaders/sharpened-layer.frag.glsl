/* amplia a imagem calculada em menos pontos e devolve o contraste das bordas */
uniform sampler2D uLayerMap;
uniform vec2 uScreenSize, uLayerTexel;
uniform float uSharpness;
void main() {
  vec2 q = gl_FragCoord.xy / uScreenSize;
  vec4 c = texture2D(uLayerMap, q),
    n = texture2D(uLayerMap, q + vec2(0.0, uLayerTexel.y)),
    s = texture2D(uLayerMap, q - vec2(0.0, uLayerTexel.y)),
    e = texture2D(uLayerMap, q + vec2(uLayerTexel.x, 0.0)),
    w = texture2D(uLayerMap, q - vec2(uLayerTexel.x, 0.0));
  #ifdef IS_OPAQUE
  /* na borda do objeto parte dos pontos caiu no fundo vazio: vale a media dos que tem cor */
  vec4 sum = c + n + s + e + w;
  if (sum.a < 4.98) {
    if (sum.a < 0.02) discard;
    gl_FragColor = vec4(sum.rgb / sum.a, 1.0);
    return;
  }
  #endif
  vec4 lowest = min(c, min(min(n, s), min(e, w))),
    highest = max(c, max(max(n, s), max(e, w)));
  vec4 room = sqrt(clamp(min(lowest, 1.0 - highest) / max(highest, 1e-3), 0.0, 1.0));
  vec4 k = -room * uSharpness;
  vec4 o = clamp((c + (n + s + e + w) * k) / (1.0 + 4.0 * k), 0.0, 1.0);
  gl_FragColor = o;
}
