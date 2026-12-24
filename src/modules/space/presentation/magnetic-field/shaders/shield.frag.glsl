uniform float uTime, uOpacity, uImpact;
uniform sampler2D uNoise;
varying vec3 n, e;
varying vec2 v;
void main() {
  float f = 1.0 - abs(dot(normalize(n), normalize(e)));
  f = pow(f, 3.2);
  float o = 0.5 + 0.5 * sin(v.x * 9.0 - uTime * 3.2 + sin(v.y * 5.0 + uTime) * 0.8);
  float x = smoothstep(2.1, 0.7, v.x);
  gl_FragColor = vec4(
    mix(vec3(0.14, 0.42, 1.0), vec3(0.4, 0.8, 1.0), uImpact) *
      f *
      x *
      (0.13 + uImpact * (0.42 + 0.3 * o)) *
      uOpacity,
    1.0
  );
}
