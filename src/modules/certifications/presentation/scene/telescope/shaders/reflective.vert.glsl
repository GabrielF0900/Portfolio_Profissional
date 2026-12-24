attribute vec3 aColor;
varying vec3 vColor, vViewNormal, vViewPosition, vObjectPosition;
void main() {
  vColor = aColor;
  vObjectPosition = position;
  vec3 n = normalize(mat3(modelMatrix) * normal);
  vec4 w = modelMatrix * vec4(position, 1.0);
  vViewNormal = normalize(mat3(viewMatrix) * n);
  vViewPosition = (viewMatrix * w).xyz;
  gl_Position = projectionMatrix * viewMatrix * vec4(w.xyz, 1.0);
}
