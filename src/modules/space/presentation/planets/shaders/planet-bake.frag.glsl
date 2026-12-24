varying vec2 vUv;
/* crateras em celulas: borda clara e fundo escuro */
float getCraters(vec3 p, float seed) {
  vec3 cell = floor(p);
  float height = 0.0;
  for (int x = -1; x <= 1; x++)
    for (int y = -1; y <= 1; y++)
      for (int z = -1; z <= 1; z++) {
        vec3 c = cell + vec3(x, y, z);
        vec3 center = c + 0.5 + 0.38 * (vec3(hash3(c + seed), hash3(c + seed + 11.3), hash3(c + seed + 23.7)) - 0.5) * 2.0;
        float radius = 0.16 + 0.34 * pow(hash3(c + seed + 37.1), 2.0);
        float d = distance(p, center) / radius;
        height += (smoothstep(1.3, 1.0, d) * smoothstep(0.7, 1.0, d) * 0.6 - smoothstep(0.95, 0.35, d) * 0.5) *
          step(0.35, hash3(c + seed + 51.9));
      }
  return height;
}
/* faixas de nuvem que se dobram umas nas outras */
vec3 bendBands(vec3 n, float strength, float scale) {
  float warp = fractalNoise(vec3(n.x, n.y * 3.5, n.z) * scale) - 0.5;
  float fine = fractalNoise(vec3(n.x, n.y * 7.0, n.z) * scale * 3.2 + warp * 3.0) - 0.5;
  return vec3(n.y + (warp * 0.6 + fine * 0.35) * strength, warp, fine);
}
/* tempestade oval: x e a distancia ao centro e y o giro do redemoinho */
vec2 getStorm(vec2 center, vec2 size) {
  vec2 d = (vUv - center) / size;
  d.x = (fract(vUv.x - center.x + 0.5) - 0.5) / size.x;
  float r = length(d);
  return vec2(r, sin(atan(d.y, d.x) * 2.0 + r * 9.0));
}
vec4 paint(vec3 n) {
  float height = 0.5;
  vec3 c = vec3(0.5);
  #ifdef IS_MERCURY
  float base = fractalNoise(n * 2.6);
  float rim = getCraters(n * 4.0, 1.0) + getCraters(n * 9.0, 5.0) * 0.7 + getCraters(n * 21.0, 9.0) * 0.45;
  height = base * 0.6 + rim * 0.35 + 0.2;
  c = mix(vec3(0.24, 0.21, 0.19), vec3(0.62, 0.56, 0.5), smoothstep(0.25, 0.75, base)) * (1.0 + rim * 0.55);
  /* raios claros de crateras jovens */
  c += vec3(0.24, 0.23, 0.22) * smoothstep(0.62, 0.86, ridgedNoise(n * 3.1 + 4.0));
  #endif
  #ifdef IS_VENUS
  vec3 b = bendBands(vec3(n.x, n.y - abs(n.y) * 0.4, n.z), 1.1, 1.6);
  float swirl = 0.5 + 0.5 * sin(b.x * 13.0 + b.z * 5.0);
  c = mix(vec3(0.78, 0.5, 0.2), vec3(1.0, 0.86, 0.6), swirl * 0.7 + b.y * 0.7 + 0.2);
  c = mix(c, vec3(1.0, 0.94, 0.8), smoothstep(0.72, 1.0, abs(n.y)) * 0.6);
  #endif
  #ifdef IS_MARS
  float land = fractalNoise(n * 1.9 + 3.0), detail = fractalNoise(n * 9.0);
  float dark = smoothstep(0.5, 0.66, land + (detail - 0.5) * 0.3) * smoothstep(0.85, 0.3, abs(n.y + 0.12));
  float ridge = ridgedNoise(n * 6.0);
  height = detail * 0.55 + ridge * 0.35 + getCraters(n * 8.0, 3.0) * 0.18;
  c = mix(vec3(0.84, 0.4, 0.18), vec3(0.95, 0.6, 0.34), smoothstep(0.3, 0.7, detail) * 0.6);
  c = mix(c, vec3(0.3, 0.13, 0.08), dark * 0.85) * (0.72 + ridge * 0.38);
  /* o grande canion, perto do equador */
  float along = fract(vUv.x - 0.32) - 0.12;
  float canyon = abs(n.y + 0.14 + sin(along * 24.0) * 0.022 + (detail - 0.5) * 0.07);
  float cut = smoothstep(0.022, 0.005, canyon) * smoothstep(0.13, 0.06, abs(along));
  c = mix(c, vec3(0.2, 0.07, 0.04), cut * 0.85);
  height -= cut * 0.5;
  float cap = smoothstep(0.945, 0.972, n.y + (detail - 0.5) * 0.09) + smoothstep(0.945, 0.975, -n.y + (detail - 0.5) * 0.09);
  c = mix(c, vec3(0.97, 0.98, 1.0), clamp(cap, 0.0, 1.0));
  #endif
  #ifdef IS_JUPITER
  vec2 storm = getStorm(vec2(0.62, 0.378), vec2(0.062, 0.062));
  vec3 b = bendBands(n, 0.14 + 0.06 * exp(-pow(abs(n.y) - 0.18, 2.0) * 90.0), 3.0);
  float y = b.x;
  float zones = 0.5 + 0.5 * sin(y * 21.0 + 0.6);
  c = mix(vec3(0.6, 0.31, 0.16), vec3(0.98, 0.88, 0.72), smoothstep(0.2, 0.75, zones));
  c = mix(c, vec3(0.5, 0.21, 0.1), smoothstep(0.075, 0.03, abs(y - 0.19)) * 0.85);
  c = mix(c, vec3(0.62, 0.3, 0.16), smoothstep(0.085, 0.03, abs(y + 0.17)) * 0.7);
  c = mix(c, vec3(1.0, 0.94, 0.82), smoothstep(0.1, 0.02, abs(y)) * 0.75);
  c = mix(c, vec3(0.5, 0.46, 0.46), smoothstep(0.62, 0.95, abs(n.y)) * 0.8);
  c *= 0.9 + b.z * 0.75;
  float eye = smoothstep(1.0, 0.72, storm.x);
  c = mix(c, vec3(1.0, 0.92, 0.8), smoothstep(1.5, 1.05, storm.x) * 0.7);
  c = mix(c, mix(vec3(0.72, 0.24, 0.1), vec3(0.9, 0.44, 0.24), 0.5 + 0.5 * storm.y), eye);
  /* perolas brancas ao sul */
  for (int i = 0; i < 6; i++) {
    vec2 pearl = getStorm(vec2(0.1 + float(i) * 0.085, 0.285), vec2(0.012, 0.014));
    c = mix(c, vec3(1.0, 0.95, 0.87), smoothstep(1.0, 0.5, pearl.x) * 0.85);
  }
  #endif
  #ifdef IS_SATURN
  vec3 b = bendBands(n, 0.035, 2.4);
  float zones = 0.5 + 0.5 * sin(b.x * 26.0) * (0.6 + 0.4 * sin(b.x * 9.0));
  c = mix(vec3(0.76, 0.56, 0.32), vec3(1.0, 0.88, 0.64), zones);
  c = mix(c, vec3(1.0, 0.93, 0.76), smoothstep(0.14, 0.0, abs(n.y)) * 0.6);
  c = mix(c, vec3(0.5, 0.5, 0.42), smoothstep(0.76, 0.99, abs(n.y)) * 0.7);
  c *= 0.97 + b.z * 0.22;
  #endif
  #ifdef IS_URANUS
  vec3 b = bendBands(n, 0.05, 1.6);
  c = mix(vec3(0.42, 0.77, 0.83), vec3(0.74, 0.96, 0.97), 0.5 + 0.5 * sin(b.x * 7.0) * 0.45);
  c = mix(c, vec3(0.93, 1.0, 1.0), smoothstep(0.55, 0.98, n.y) * 0.55);
  #endif
  #ifdef IS_NEPTUNE
  vec2 storm = getStorm(vec2(0.42, 0.39), vec2(0.05, 0.05));
  vec3 b = bendBands(n, 0.16, 2.2);
  c = mix(vec3(0.05, 0.16, 0.66), vec3(0.24, 0.5, 1.0), 0.5 + 0.5 * sin(b.x * 12.0));
  c = mix(c, vec3(0.03, 0.08, 0.36), smoothstep(1.0, 0.55, storm.x) * 0.85);
  float wisps = smoothstep(0.58, 0.8, fractalNoise(vec3(n.x * 2.0, n.y * 26.0, n.z * 2.0) + 5.0));
  c = mix(c, vec3(0.93, 0.97, 1.0), wisps * smoothstep(0.75, 0.3, abs(n.y)) * 0.75);
  c = mix(c, vec3(1.0), smoothstep(0.3, 0.0, abs(storm.x - 1.12)) * step(0.0, 0.39 - vUv.y) * 0.6);
  #endif
  return vec4(clamp(c, 0.0, 1.0), clamp(height, 0.0, 1.0));
}
void main() {
  float longitude = (vUv.x - 0.5) * 6.283185, latitude = (vUv.y - 0.5) * 3.141593;
  gl_FragColor = paint(vec3(sin(longitude) * cos(latitude), sin(latitude), cos(longitude) * cos(latitude)));
}
