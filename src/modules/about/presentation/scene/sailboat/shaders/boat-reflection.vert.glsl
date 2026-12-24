uniform float uTime;
varying float vHeight;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vHeight = max(w.y, 0.0);
  w.y = -w.y * 0.86;
  w.x +=
    sin(vHeight * 7.0 + uTime * 2.6) * 0.1 * (0.3 + vHeight * 0.35) +
    sin(vHeight * 17.0 - uTime * 3.7) * 0.045 * vHeight;
  gl_Position = projectionMatrix * viewMatrix * w;
}
