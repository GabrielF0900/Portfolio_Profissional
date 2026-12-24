varying vec2 vPoint;
varying float vSeed;
uniform float uTime;
void main() {
  float d = length(vPoint);
  float blink = 0.15 + 0.85 * smoothstep(0.55, 0.8, sin(uTime * 2.4 + vSeed * 6.28));
  float o = (exp(-d * d * 9.0) * 0.7 + exp(-d * d * 70.0) * 1.8) * blink;
  gl_FragColor = vec4(vec3(1.0, 0.13, 0.08) * o * smoothstep(1.0, 0.7, d), 1.0);
}
