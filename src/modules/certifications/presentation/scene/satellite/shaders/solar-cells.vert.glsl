varying vec2 vUv;
varying vec3 vViewNormal, vViewPosition;
void main() {
  vUv = uv;
  vViewNormal = normalize(mat3(modelViewMatrix) * normal);
  vViewPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
  gl_Position = projectionMatrix * vec4(vViewPosition, 1.0);
}
