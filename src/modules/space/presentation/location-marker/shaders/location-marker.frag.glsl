varying vec2 u;
uniform float uTime, uOpacity;
void main() {
  float d = length(u) * 2.0,
    o = 0.0;
  for (int i = 0; i < 3; i++) {
    float f = fract(uTime * 0.22 + float(i) / 3.0);
    o += smoothstep(0.018, 0.0, abs(d - f * 0.95)) * (1.0 - f) * 0.8;
  }
  o += exp(-d * d * 420.0) * 2.2 + exp(-d * d * 30.0) * 0.35;
  gl_FragColor = vec4(
    mix(vec3(1.0, 0.6, 0.25), vec3(1.0), exp(-d * d * 900.0)) * o * uOpacity,
    1.0
  );
}
