attribute vec2 aPennantUv;
varying vec2 vPennantUv;
uniform float uTime;
void main() {
  vPennantUv = aPennantUv;
  vec3 p = position;
  p.z += sin(aPennantUv.x * 8.0 - uTime * 6.0) * 0.09 * aPennantUv.x;
  p.y += sin(aPennantUv.x * 6.0 - uTime * 5.0) * 0.05 * aPennantUv.x;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
