varying float vOpacity;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  gl_FragColor = vec4(
    (vec3(1.0, 0.66, 0.3) * exp(-d * d * 4.0) + exp(-d * d * 28.0)) *
      max(vOpacity, 0.0) *
      step(d, 1.0),
    1.0
  );
}
