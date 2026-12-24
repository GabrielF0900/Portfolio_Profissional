varying float k;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  gl_FragColor = vec4(vec3(0.8, 0.91, 1.0) * k * smoothstep(1.0, 0.1, d), 1.0);
}
