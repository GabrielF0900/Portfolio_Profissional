attribute vec3 aColor;
varying vec3 vColor, vNormal, vWorldPosition, vViewNormal;
void main() {
  vColor = aColor;
  vNormal = normalize(mat3(modelMatrix) * normal);
  vWorldPosition = (modelMatrix * vec4(position, 1.0)).xyz;
  vViewNormal = normalize(mat3(viewMatrix) * vNormal);
  gl_Position = projectionMatrix * viewMatrix * vec4(vWorldPosition, 1.0);
}
