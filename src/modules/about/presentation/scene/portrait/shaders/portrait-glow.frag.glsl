varying vec2 vUv;
uniform float uFormation, uTime;
void main() {
  float d = length(vUv * vec2(1.0, 1.05) - vec2(0.0, 0.02));
  vec3 c =
    vec3(0.1, 0.3, 0.92) * exp(-d * d * 4.6) * 0.62 +
    vec3(0.32, 0.62, 1.0) * exp(-d * d * 13.0) * 0.42;
  gl_FragColor = vec4(c * smoothstep(0.1, 0.9, uFormation) * smoothstep(1.0, 0.55, d), 1.0);
}
