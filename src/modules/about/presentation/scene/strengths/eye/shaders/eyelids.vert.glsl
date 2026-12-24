attribute vec2 aStrand;
varying vec4 vColor;
void main() {
  float f = position.y,
    s = position.z,
    x = position.x * 1.1;
  float m = pow(max(1.0 - position.x * position.x, 0.0), 0.8);
  float y =
    eyelid(x, s) +
    s *
      f *
      f *
      (s > 0.0
        ? 0.26
        : 0.13) *
      m *
      (1.0 + 0.16 * sin(position.x * 5.0 + uTime * 0.8 + f * 3.0));
  float x2 = x * (1.0 + f * 0.05) + s * 0.015 * sin(uTime * 0.5 + f * 5.0);
  float o = smoothstep(aStrand.x * 0.55, aStrand.x * 0.55 + 0.12, uFormation * 1.1);
  float pu = pow(0.5 + 0.5 * sin(aStrand.x * 13.0 - uTime * 1.6 + f * 2.6), 10.0);
  vec3 q = mix(vec3(0.62, 0.88, 1.0), vec3(0.26, 0.4, 1.0), f);
  q = mix(q, vec3(0.8, 0.36, 1.0), smoothstep(0.55, 1.0, f) * 0.8);
  vColor = vec4(
    q * (0.75 * pow(1.0 - f, 2.2) + 0.13) + vec3(1.0, 0.82, 0.62) * pu * (1.0 - f) * 0.75,
    o * (0.35 + 0.65 * m)
  );
  gl_Position = projectionMatrix * modelViewMatrix * vec4(x2, y, f * 0.22 * m, 1.0);
}
