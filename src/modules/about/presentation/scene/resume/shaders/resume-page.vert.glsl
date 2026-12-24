varying vec2 vUv;
varying float vShade;
uniform float uTime;
void main() {
  vUv = uv;
  vec3 p = position;
  float w = sin(p.x * 0.9 + p.y * 0.5 + uTime * 0.8);
  p.z += w * 0.055 + 0.05 * p.x * p.x;
  vShade = cos(p.x * 0.9 + p.y * 0.5 + uTime * 0.8) * 0.06 - p.x * 0.05;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
