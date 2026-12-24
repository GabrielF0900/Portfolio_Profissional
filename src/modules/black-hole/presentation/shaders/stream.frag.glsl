varying float vLight, vHeat;
void main() {
  vec2 q = gl_PointCoord * 2.0 - 1.0;
  float glow = exp(-dot(q, q) * 3.2) - 0.04;
  if (glow <= 0.0) discard;
  vec3 c = mix(vec3(1.0, 0.42, 0.1), vec3(1.0, 0.8, 0.6), vHeat);
  gl_FragColor = vec4(c * glow * vLight * 0.13, 1.0);
}
