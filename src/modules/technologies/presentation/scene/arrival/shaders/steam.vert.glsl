attribute float aSeed;
varying vec2 vPoint;
varying float vSeed;
void main() {
  vPoint = position.xy + 0.5;
  vSeed = aSeed;
  vec4 view = viewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  view.xy += position.xy * 7.0;
  gl_Position = projectionMatrix * view;
}
