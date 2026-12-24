varying vec4 vColor;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  gl_FragColor = vec4(vColor.rgb * vColor.a * exp(-d * d * 3.0), 1.0);
}
