varying vec3 vWorldPosition;
void main() {
  vWorldPosition = position;
  gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
}
