varying vec2 vUv;
uniform sampler2D uNameMap;
uniform float uOpacity;
void main() {
  vec4 c = texture2D(uNameMap, vUv);
  gl_FragColor = vec4(c.rgb / max(c.a, 0.001), c.a * uOpacity);
}
