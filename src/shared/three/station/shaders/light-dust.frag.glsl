varying float vOpacity;
uniform vec3 uColor;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  gl_FragColor = vec4(
    (uColor * exp(-d * d * 4.0) * 0.8 + exp(-d * d * 30.0)) * vOpacity * step(d, 1.0),
    1.0
  );
}
