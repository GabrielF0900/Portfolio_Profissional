varying vec2 vPoint;
varying float vSeed;
uniform float uTime;
uniform sampler2D uNoise;
void main() {
  vec2 q = vPoint - vec2(0.5, 0.0);
  float n = texture2D(
    uNoise,
    vec2(vPoint.x * 0.25 + vSeed * 3.0, vPoint.y * 0.22 - uTime * 0.045 + vSeed)
  ).r;
  q.x += (n - 0.5) * 0.35 * vPoint.y;
  float o =
    exp(-q.x * q.x * (34.0 - 22.0 * vPoint.y)) *
    smoothstep(0.0, 0.15, vPoint.y) * smoothstep(1.0, 0.25, vPoint.y) *
    smoothstep(0.28, 0.75, n);
  gl_FragColor = vec4(0.5, 0.52, 0.72, o * 0.36);
}
