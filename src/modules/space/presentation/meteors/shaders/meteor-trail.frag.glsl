varying vec2 q;
varying float x;
void main() {
  float at = min(uProgress, 1.0) - x,
    ag = uProgress - x,
    l = burnCurve(x);
  float y = abs(q.y);
  float nu = exp(-y * y * 60.0),
    lar = exp(-y * y * 7.0);
  float fogo = exp(-at * 7.0) * (1.0 - smoothstep(1.0, 1.12, uProgress));
  vec3 c = mix(vec3(1.0, 0.93, 0.8), vec3(1.0, 0.5, 0.16), smoothstep(0.0, 0.22, at));
  c = mix(c, vec3(0.8, 0.2, 0.22), smoothstep(0.18, 0.5, at));
  vec3 o = c * fogo * (nu * 1.5 + lar * 0.3) * l;
  o += vec3(0.75, 1.0, 0.9) * exp(-at * 46.0) * lar * l * (1.0 - smoothstep(0.98, 1.02, uProgress));
  o +=
    vec3(0.3, 0.75, 0.62) *
    exp(-ag * 2.1) *
    l *
    exp(-y * y * (26.0 - 16.0 * clamp(ag, 0.0, 1.0))) *
    0.26 *
    (0.65 + 0.35 * sin(x * 60.0 + uTime * 2.0 + uSeed * 9.0));
  gl_FragColor = vec4(o * uBrightness * smoothstep(1.0, 0.7, y), 1.0);
}
