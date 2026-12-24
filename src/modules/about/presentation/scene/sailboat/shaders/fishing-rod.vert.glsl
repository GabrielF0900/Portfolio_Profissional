attribute vec3 aColor;
varying vec3 vColor, vNormal, vWorldPosition;
uniform float uBend;
void main() {
  vColor = aColor;
  vNormal = mat3(modelMatrix) * normal;
  vec3 p = position;
  float t = max(-p.x - 0.4, 0.0);
  p.y -= uBend * t * t;
  p.x += uBend * t * t * 0.35;
  vWorldPosition = (modelMatrix * vec4(p, 1.0)).xyz;
  gl_Position = projectionMatrix * viewMatrix * vec4(vWorldPosition, 1.0);
}
