varying vec4 vColor;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  gl_FragColor = vec4(
    (vColor.rgb * exp(-d * d * 4.0) + exp(-d * d * 26.0) * 1.3) * vColor.a * step(d, 1.0),
    1.0
  );
}
