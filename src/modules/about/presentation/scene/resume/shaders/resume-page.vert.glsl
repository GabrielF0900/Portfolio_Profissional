varying vec2 vUv;
varying float vShade;
uniform float uTime, uIndex, uOpacity;
void main() {
  vUv = uv;
  vec3 p = position;
  /* a brisa do mar corre pela folha e mexe mais nas pontas de baixo */
  float loose = smoothstep(0.7, 0.0, uv.y),
    phase = p.x * 1.1 + p.y * 0.8 - uTime * 1.5 + uIndex * 2.4,
    ripple = p.x * 2.6 - p.y * 1.9 - uTime * 2.7 + uIndex;
  p.z +=
    sin(phase) * (0.06 + 0.1 * loose) + sin(ripple) * 0.028 * loose + 0.05 * p.x * p.x;
  p.z += (1.0 - uOpacity) * p.y * p.y * 0.12;
  vShade = cos(phase) * (0.05 + 0.05 * loose) + cos(ripple) * 0.03 * loose - p.x * 0.035;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
