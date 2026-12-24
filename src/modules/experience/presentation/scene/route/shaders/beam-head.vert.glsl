varying vec2 vUv;
void main() {
  vUv = uv;
  vec4 p = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  p.xy += position.xy * 0.075;
  gl_Position = projectionMatrix * p;
}
