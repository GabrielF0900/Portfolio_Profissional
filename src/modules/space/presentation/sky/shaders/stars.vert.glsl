attribute vec3 aColor;
attribute float aSize;
varying vec3 vColor;
uniform mat3 uSkyRotation;
uniform float uPixelScale, uTime, uIntensity;
void main() {
  vColor = aColor * uIntensity * (0.78 + 0.22 * sin(uTime * (1.0 + fract(position.y * 7.3) * 2.2) + position.x * 9.0));
  gl_Position = projectionMatrix * vec4(uSkyRotation * position, 1.0);
  gl_Position.z = gl_Position.w * 0.99999;
  gl_PointSize = aSize * uPixelScale;
}
