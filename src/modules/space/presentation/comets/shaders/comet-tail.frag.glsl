varying vec4 v;
varying float b;
uniform float uTime;
void main() {
  float s = v.x,
    x = v.y;
  float f =
    v.z > 0.5
      ? exp(-x * x * 3.6) * pow(1.0 - s, 1.7) * (0.75 + 0.25 * sin(s * 46.0 - uTime * 5.0 + v.w))
      : exp(-x * x * 3.0) *
      pow(1.0 - s, 2.3) *
      (0.72 + 0.28 * sin(x * 9.0 + s * 9.0 + v.w) * sin(x * 5.0 - uTime * 0.7));
  vec3 c =
    v.z > 0.5
      ? mix(vec3(0.75, 0.93, 1.0), vec3(0.16, 0.46, 1.0), smoothstep(0.0, 0.4, s)) * 0.36
      : mix(vec3(1.0, 0.96, 0.88), vec3(1.0, 0.56, 0.24), smoothstep(0.0, 0.34, s)) * 0.5;
  c += vec3(0.9, 0.97, 1.0) * exp(-s * 24.0) * exp(-x * x * 5.0) * 0.9;
  f *= smoothstep(1.0, 0.7, abs(x));
  gl_FragColor = vec4(c * f * b, 1.0);
}
