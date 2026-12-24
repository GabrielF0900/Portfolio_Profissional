varying float vHeight;
uniform float uDawn;
void main() {
  if (vHeight < 0.0) discard;
  gl_FragColor = vec4(
    mix(vec3(0.01, 0.02, 0.04), vec3(0.14, 0.07, 0.1), uDawn),
    0.42 * exp(-vHeight * 0.35)
  );
}
