varying vec4 vColor;
void main() {
  float d = length(gl_PointCoord - 0.5);
  gl_FragColor = vec4(vColor.rgb * vColor.a * smoothstep(0.5, 0.18, d), 1.0);
}
