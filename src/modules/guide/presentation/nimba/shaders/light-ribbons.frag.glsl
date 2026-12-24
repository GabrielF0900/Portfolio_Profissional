varying vec4 c;
void main() {
  gl_FragColor = vec4(c.rgb * c.a * BRIGHTNESS, 1.0);
}
