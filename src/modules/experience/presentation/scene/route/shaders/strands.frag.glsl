varying vec2 vStrand;
uniform float uTime, uOpacity;
void main() {
  float d = fract(vStrand.x * 5.0 - uTime * (0.12 + 0.03 * vStrand.y) + vStrand.y * 0.23);
  vec3 c = mix(vec3(0.2, 0.42, 1.0), vec3(0.5, 0.3, 1.0), step(5.5, vStrand.y));
  gl_FragColor = vec4(
    (c * 0.55 + vec3(0.7, 0.92, 1.0) * exp(-d * 9.0) * smoothstep(0.0, 0.06, d) * 1.5) *
      getRouteVisibility(vStrand.x) *
      uOpacity,
    1.0
  );
}
