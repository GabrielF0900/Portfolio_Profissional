uniform vec3 uCenter;
uniform float uSize;
varying vec2 vPoint;
void main() {
  vPoint = position.xy * 2.0;
  gl_Position = projectionMatrix * vec4(uCenter + vec3(position.xy * uSize, 0.0), 1.0);
}
