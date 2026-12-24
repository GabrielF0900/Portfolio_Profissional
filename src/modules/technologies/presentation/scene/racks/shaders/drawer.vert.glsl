varying vec2 vUv;
varying vec3 vWorldPosition, vNormal, vObjectNormal;
void main() {
  vUv = uv;
  vObjectNormal = normal;
  vNormal = mat3(modelMatrix) * normal;
  vWorldPosition = (modelMatrix * vec4(position, 1.0)).xyz;
  gl_Position = projectionMatrix * viewMatrix * vec4(vWorldPosition, 1.0);
}
