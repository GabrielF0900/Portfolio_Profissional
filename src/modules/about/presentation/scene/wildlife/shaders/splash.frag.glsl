varying float vOpacity;
uniform float uDawn;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  gl_FragColor = vec4(
    mix(vec3(0.5, 0.62, 0.8), vec3(1.0, 0.84, 0.72), uDawn),
    vOpacity * exp(-d * d * 3.2) * smoothstep(1.0, 0.7, d)
  );
}
