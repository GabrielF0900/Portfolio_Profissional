varying vec4 vColor;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  gl_FragColor = vec4(
    (vColor.rgb * exp(-d * d * 5.0) + vec3(1.0) * exp(-d * d * 40.0) * 0.8) *
      vColor.a *
      step(d, 1.0),
    1.0
  );
}
