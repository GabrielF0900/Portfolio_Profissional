varying vec3 vColor;
void main() {
  float d = length(gl_PointCoord - 0.5);
  gl_FragColor = vec4(vColor * (smoothstep(0.5, 0.05, d) + exp(-d * d * 60.0) * 0.8), 1.0);
}
