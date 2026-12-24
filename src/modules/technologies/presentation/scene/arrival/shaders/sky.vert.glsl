varying vec3 vDirection;
uniform vec3 uCameraPosition;
void main() {
  vDirection = position;
  gl_Position = projectionMatrix * viewMatrix * vec4(position + uCameraPosition, 1.0);
}
