attribute vec4 aColor;
uniform float uPixelScale, uFormation;
varying vec4 vColor;
void main() {
  vColor = vec4(aColor.rgb, aColor.a * uFormation);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = uPixelScale * (3.0 + 9.0 * aColor.a);
}
