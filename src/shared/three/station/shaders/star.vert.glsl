varying vec2 vUv;
uniform float uSize;
void main() {
  vUv = uv;
  vec4 p = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  p.xy += position.xy * 0.062 * uSize;
  gl_Position = projectionMatrix * p;
}
