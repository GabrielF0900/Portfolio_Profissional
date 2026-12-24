varying float vProgress;
uniform float uTime, uOpacity;
void main() {
  float s = fract(vProgress * 3.0 - uTime * 0.1);
  gl_FragColor = vec4(vec3(0.35, 0.62, 1.0) * (0.22 + exp(-s * 6.0) * 0.9) * uOpacity, 1.0);
}
