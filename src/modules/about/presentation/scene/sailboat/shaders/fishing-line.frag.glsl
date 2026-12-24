uniform float uDawn;
void main() {
  gl_FragColor = vec4(mix(vec3(0.6, 0.7, 0.85), vec3(1.0, 0.93, 0.82), uDawn), 0.75);
}
