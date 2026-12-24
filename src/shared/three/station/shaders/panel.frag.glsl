varying vec2 vUv;
uniform sampler2D uMap;
uniform float uOpacity, uPresence;
void main() {
  vec4 c = texture2D(uMap, vUv);
  gl_FragColor = vec4(c.rgb, c.a * uOpacity * uPresence);
}
