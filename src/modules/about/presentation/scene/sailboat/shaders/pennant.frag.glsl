varying vec2 vPennantUv;
uniform float uDawn;
void main() {
  gl_FragColor = vec4(
    mix(
      vec3(0.95, 0.95, 0.98),
      mix(vec3(0.12, 0.32, 0.86), vec3(0.9, 0.18, 0.14), step(0.5, vPennantUv.y)),
      step(0.34, vPennantUv.x)
    ) *
      (0.35 + 0.65 * uDawn),
    1.0
  );
}
