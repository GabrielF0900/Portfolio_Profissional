varying vec4 c;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  gl_FragColor = vec4(
    (c.rgb * (exp(-d * d * 9.0) * 0.42) + vec3(1.0) * exp(-d * d * 120.0) * 1.3) *
      c.a *
      smoothstep(1.0, 0.7, d),
    1.0
  );
}
