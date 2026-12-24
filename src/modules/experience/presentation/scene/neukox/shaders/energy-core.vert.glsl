varying vec3 vNormal, vDirection;
void main() {
  vNormal = normalize(normalMatrix * normal);
  vDirection = normal;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
