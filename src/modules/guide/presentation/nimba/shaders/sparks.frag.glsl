varying vec4 c;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  gl_FragColor = vec4(c.rgb * c.a * exp(-d * d * 5.0), 1.0);
}
