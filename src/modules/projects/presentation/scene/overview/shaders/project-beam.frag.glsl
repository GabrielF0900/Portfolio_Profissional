varying vec2 vUv;
varying float vFacing;
uniform float uTime, uProgress, uIndex;
void main() {
  float k = smoothstep(uIndex * 0.14, uIndex * 0.14 + 0.4, uProgress);
  float o =
    pow(vFacing, 1.6) *
    (1.0 - vUv.y * 0.55) *
    (0.55 + 0.8 * pow(0.5 + 0.5 * sin(vUv.y * 24.0 - uTime * 4.0 + uIndex), 6.0)) *
    step(vUv.y, k);
  gl_FragColor = vec4(mix(vec3(0.25, 0.6, 1.0), vec3(1.0, 0.75, 0.45), vUv.y) * o * k * 2.6, 1.0);
}
