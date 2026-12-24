varying float vOpacity;
uniform float uDawn;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  gl_FragColor = vec4(
    mix(vec3(0.55, 0.66, 0.82), vec3(1.0, 0.86, 0.76), uDawn),
    vOpacity * exp(-d * d * 3.0) * smoothstep(1.0, 0.7, d)
  );
}
