varying vec2 vUv;
uniform float uOpacity, uTime;
void main() {
  vec2 q = (vUv - 0.5) * 2.0;
  float d = length(q),
    t = 0.85 + 0.15 * sin(uTime * 7.0);
  gl_FragColor = vec4(
    (vec3(1.0, 0.72, 0.42) * exp(-d * d * 22.0) * 0.8 +
      vec3(1.0) * exp(-d * d * 240.0) * 1.6 +
      vec3(0.6, 0.8, 1.0) * exp(-abs(q.y) * 70.0) * exp(-abs(q.x) * 4.5) * 0.6) *
      t *
      uOpacity *
      smoothstep(1.0, 0.6, d),
    1.0
  );
}
