varying vec2 vUv;
uniform float uSize;
void main() {
  vUv = uv * 2.0 - 1.0;
  vec4 q = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  q.xy += position.xy * uSize;
  q.z += 0.6;
  gl_Position = projectionMatrix * q;
}
