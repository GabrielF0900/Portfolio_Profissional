attribute vec3 aColor;
varying vec3 vColor, vNormal, vWorldPosition;
void main() {
  vColor = aColor;
  vNormal = mat3(modelMatrix) * normal;
  vWorldPosition = (modelMatrix * vec4(position, 1.0)).xyz;
  gl_Position = projectionMatrix * viewMatrix * vec4(vWorldPosition, 1.0);
}
