varying vec4 vColor;
void main() {
  if (vColor.a < 0.004) discard;
  vec2 q = gl_PointCoord * 2.0 - 1.0;
  float d = exp(-dot(q, q) * 3.2);
  gl_FragColor = vec4(vColor.rgb * d * vColor.a * 1.15, 1.0);
}
