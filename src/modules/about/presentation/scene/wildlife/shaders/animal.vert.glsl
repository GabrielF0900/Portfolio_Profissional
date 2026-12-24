attribute vec3 aColor;
varying vec3 vColor, vNormal, vWorldPosition;
void main() {
  vColor = aColor;
  vWorldPosition = bendBody(position, normal, vNormal);
  gl_Position = projectionMatrix * viewMatrix * vec4(vWorldPosition, 1.0);
}
