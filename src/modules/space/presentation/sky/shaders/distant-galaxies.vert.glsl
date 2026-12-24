attribute vec4 aGalaxyShape;
attribute vec3 aColor;
uniform mat3 uSkyRotation;
uniform float uPixelScale, uTime;
varying vec4 vShape;
varying vec3 vColor;
void main() {
  vShape = aGalaxyShape;
  vColor = aColor;
  gl_Position = projectionMatrix * vec4(uSkyRotation * position, 1.0);
  gl_Position.z = gl_Position.w * 0.99999;
  gl_PointSize =
    aGalaxyShape.x *
    uPixelScale *
    (aGalaxyShape.w > 1.5
      ? 0.9 + 0.1 * sin(uTime * 1.7 + aGalaxyShape.y * 9.0)
      : 1.0);
}
