varying vec4 k;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  gl_FragColor = vec4(
    (k.rgb * (exp(-d * d * 14.0) * 0.55 + exp(-d * 4.0) * 0.3) + exp(-d * d * 130.0) * 1.2) *
      k.a *
      smoothstep(1.0, 0.75, d),
    1.0
  );
}
