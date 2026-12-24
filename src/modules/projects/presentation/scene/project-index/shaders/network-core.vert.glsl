varying vec3 vViewNormal, vObjectPosition;
void main() {
  vObjectPosition = position;
  vViewNormal = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
