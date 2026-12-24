varying float vHeight;
uniform vec3 uColor;
uniform float uDawn, uTime;
void main() {
  float q = 0.62 + 0.38 * sin(vHeight * 23.0 + uTime * 3.1 + gl_FragCoord.x * 0.03);
  gl_FragColor = vec4(
    uColor * (0.25 + uDawn),
    0.62 * exp(-vHeight * 0.42) * smoothstep(-0.1, 0.35, q)
  );
}
