varying vec3 vWorldPosition, vNormal;
varying float vSeed, vHeight, vTop;
/* predios com janelas acesas uma a uma. De longe, elas viram uma claridade continua. */
void main() {
  vec3 w = vWorldPosition, N = vNormal;
  float sun = max(dot(N, normalize(vec3(-0.72, 0.3, -0.42))), 0.0);
  float style = fract(vSeed * 7.0);
  vec3 wall = mix(vec3(0.13, 0.17, 0.27), vec3(0.34, 0.27, 0.27), style);
  vec3 c = wall * (mix(vec3(0.05, 0.065, 0.11), vec3(0.19, 0.28, 0.54), N.y * 0.5 + 0.5) +
    vec3(1.15, 0.5, 0.26) * sun * 0.85);
  if (N.y < 0.5) {
    float across = abs(N.x) > 0.5 ? w.z : w.x;
    vec2 q = vec2(across, w.y) / vec2(mix(1.7, 2.9, fract(vSeed * 13.0)), 2.9);
    vec2 cell = floor(q), f = fract(q), pixel = fwidth(q);
    float r = random(cell + floor(vSeed * 900.0));
    float isLit = step(0.56, r) * step(0.8, w.y);
    vec2 opening =
      smoothstep(vec2(0.14, 0.2), vec2(0.15, 0.21) + pixel, f) *
      smoothstep(vec2(0.87, 0.83) + pixel, vec2(0.86, 0.82), f);
    vec3 warm = mix(vec3(1.0, 0.56, 0.2), vec3(1.0, 0.78, 0.46), fract(r * 7.0));
    vec3 light = mix(warm, vec3(0.5, 0.82, 1.0), step(0.8, fract(r * 17.0))) *
      (0.5 + 0.95 * fract(r * 31.0));
    /* vidro apagado reflete o ceu */
    vec3 glass = mix(vec3(0.02, 0.035, 0.085), vec3(0.16, 0.13, 0.24), sun);
    float isNear = 1.0 - smoothstep(0.35, 1.1, max(pixel.x, pixel.y));
    vec3 nearColor = mix(c, mix(glass, light, isLit), opening.x * opening.y);
    c = mix(c + vec3(1.0, 0.62, 0.32) * 0.2, nearColor, isNear);
    /* coroa de luz no alto das torres */
    float isTower = step(46.0, vTop) * step(0.45, fract(vSeed * 29.0));
    vec3 crown = mix(vec3(0.2, 0.6, 1.0), vec3(1.0, 0.4, 0.75), step(0.55, fract(vSeed * 43.0)));
    c += crown * isTower * (smoothstep(1.6, 0.8, vTop - w.y) * 1.1 + exp(-(vTop - w.y) * 0.16) * 0.2);
  }
  /* claridade alaranjada que sobe das ruas */
  c += vec3(1.0, 0.46, 0.16) * 0.15 * exp(-w.y * 0.12);
  gl_FragColor = vec4(toneMap(addDuskAir(c, w, uCameraPosition)), 1.0);
}
