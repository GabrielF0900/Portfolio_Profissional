varying vec2 vThread;
uniform float uTime, uFormation;
void main() {
  float p = fract(uTime * 0.16 - vThread.y / 3.0);
  float d = vThread.x - p * 3.2;
  gl_FragColor = vec4(
    (vec3(0.32, 0.58, 1.0) * 0.7 + vec3(1.0, 0.86, 0.62) * exp(-d * d * 50.0) * 1.3) *
      smoothstep(0.55, 0.9, uFormation) *
      smoothstep(0.0, 0.25, vThread.x),
    1.0
  );
}
