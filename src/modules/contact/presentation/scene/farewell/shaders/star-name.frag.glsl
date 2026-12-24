varying vec4 vColor;
varying float vGlint;
void main() {
  vec2 q = (gl_PointCoord - 0.5) * 2.0;
  float d = length(q);
  float dust = exp(-d * d * 3.6);
  /* nas grandes, miolo firme e quatro pontas finas */
  float rays = exp(-abs(q.x) * 26.0 - abs(q.y) * 3.6) + exp(-abs(q.y) * 26.0 - abs(q.x) * 3.6);
  float glint = exp(-d * d * 60.0) * 1.4 + rays * 0.8 + exp(-d * d * 7.0) * 0.16;
  float light = mix(dust, glint, smoothstep(0.0, 0.2, vGlint)) * smoothstep(1.0, 0.7, d);
  gl_FragColor = vec4(vColor.rgb * light * vColor.a * 1.25, 1.0);
}
