varying vec2 vUv;
uniform float uScale, uNameOffset;
void main() {
  vUv = uv;
  vec4 p = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  p.xy += (position.xy * vec2(0.14, 0.022) + vec2(0.0, uNameOffset)) * uScale;
  gl_Position = projectionMatrix * p;
}
