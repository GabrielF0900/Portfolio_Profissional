uniform vec3 uCenter;
uniform float uSize;
varying vec2 vUv;
void main() {
  vUv = uv - 0.5;
  gl_Position = projectionMatrix * vec4(uCenter + vec3(position.xy * uSize, 0.0), 1.0);
}
