uniform float uOpacity, uSize, uPixelScale;
varying float vOpacity;
void main() {
  vec3 p = vec3(0.0);
  float o = 1.0;
  moveGrain(position, p, o);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = uPixelScale * uSize * (0.6 + 0.8 * position.y);
  vOpacity = o * uOpacity;
}
