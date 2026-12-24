varying vec2 vUv;
uniform sampler2D uMap;
uniform float uOpacity, uPresence;
void main() {
  /* le uma versao maior da imagem, para as letras pequenas ficarem firmes */
  vec4 c = texture2D(uMap, vUv, -0.8);
  gl_FragColor = vec4(c.rgb, c.a * uOpacity * uPresence);
}
