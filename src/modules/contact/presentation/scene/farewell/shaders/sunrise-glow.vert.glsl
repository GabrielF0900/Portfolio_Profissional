varying vec2 vPlace;
void main() {
  vPlace = uv * 2.0 - 1.0;
  /* sempre de frente para a camera */
  vec4 p = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  p.xy += position.xy;
  gl_Position = projectionMatrix * p;
}
