varying vec4 vColor;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  gl_FragColor = vec4(
    (vColor.rgb * exp(-d * d * 4.5) + vec3(1.0) * exp(-d * d * 60.0) * 0.6) * vColor.a,
    1.0
  );
}
