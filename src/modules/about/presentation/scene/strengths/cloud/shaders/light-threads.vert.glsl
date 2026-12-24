attribute vec2 aThread;
varying vec2 vThread;
void main() {
  vThread = aThread;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
