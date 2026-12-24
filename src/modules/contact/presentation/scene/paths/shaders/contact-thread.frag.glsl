varying vec2 vUv;
varying float vFacing;
uniform float uTime, uOpacity, uIndex;
void main() {
  float end = uOpacity * 1.3 - uIndex * 0.06;
  if (vUv.x > end) discard;
  float s = fract(vUv.x - uTime * 0.22 + uIndex * 0.27);
  float packet = exp(-pow((s - 0.5) * 12.0, 2.0));
  vec3 color = mix(vec3(1.0, 0.56, 0.22), vec3(0.24, 0.62, 1.0), smoothstep(0.1, 0.7, vUv.x));
  float core = pow(vFacing, 5.0), halo = pow(vFacing, 1.6);
  vec3 light = color * (halo * 0.3 + core * 0.45) + mix(color, vec3(1.0), 0.55) * core * packet;
  gl_FragColor = vec4(light * uOpacity * smoothstep(1.0, 0.9, vUv.x), 1.0);
}
