varying float vOpacity;
void main() {
  gl_FragColor = vec4(0.13, 0.07, 0.12, smoothstep(0.25, 0.9, vOpacity) * 0.92);
}
