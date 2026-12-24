varying vec2 vUv;
uniform float uOpacity;
void main() {
  float d = length((vUv - 0.5) * 2.0);
  gl_FragColor = vec4(0.004, 0.012, 0.045, uOpacity * 0.72 * smoothstep(1.0, 0.3, d));
}
