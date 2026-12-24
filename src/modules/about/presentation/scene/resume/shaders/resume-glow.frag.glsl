varying vec2 vUv;
uniform float uOpacity, uTime;
void main() {
  vec2 q = (vUv - 0.5) * 2.0;
  float d = length(q);
  float o = exp(-d * d * 3.4) * (0.24 + 0.06 * sin(uTime * 1.1)) * smoothstep(1.0, 0.6, d);
  gl_FragColor = vec4(vec3(1.0, 0.62, 0.3) * o * uOpacity, 1.0);
}
