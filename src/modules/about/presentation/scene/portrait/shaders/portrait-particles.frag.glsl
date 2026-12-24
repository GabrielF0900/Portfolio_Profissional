varying vec4 vColor;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  gl_FragColor = vec4(vColor.rgb * vColor.a * smoothstep(1.0, 0.2, d), 1.0);
}
