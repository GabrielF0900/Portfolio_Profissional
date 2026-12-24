attribute vec3 aColor;
varying vec3 vColor, vNormal, vWorldPosition;
void main() {
  vColor = aColor;
  vNormal = normal;
  vWorldPosition = position;
  gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
}
