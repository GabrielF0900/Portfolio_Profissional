varying vec2 vUv;
varying float vFacing;
uniform float uTime, uOpacity;
void main() {
  float s = fract(vUv.y * 2.4 - uTime * 0.55);
  float packet = exp(-pow((s - 0.5) * 7.0, 2.0));
  float light = pow(vFacing, 1.5) * pow(1.0 - vUv.y, 1.3) * (0.7 + 1.9 * packet);
  light *= smoothstep(0.0, 0.03, vUv.y);
  vec3 color = mix(vec3(0.28, 0.66, 1.0), vec3(1.0), pow(vFacing, 5.0) * 0.7);
  gl_FragColor = vec4(color * light * uOpacity, 1.0);
}
