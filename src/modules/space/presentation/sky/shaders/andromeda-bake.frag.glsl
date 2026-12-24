varying vec2 u;
float gs(vec2 p, float s) {
  return exp(-dot(p, p) / (s * s));
}
/* sorteio por celula sem padrao visivel, mesmo com milhares de celulas lado a lado */
float grainHash(vec2 cell, float seed) {
  vec3 p = fract(vec3(cell.xyx) * vec3(0.1031, 0.103, 0.0973) + seed * 0.137);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}
/* estrelas e aglomerados redondos, em lugares e tamanhos sorteados, sem desenhar uma grade */
float starGrain(vec2 q, float chance, float radius, out float tone) {
  q = mat2(0.83, 0.56, -0.56, 0.83) * q;
  vec2 home = floor(q);
  float light = 0.0;
  tone = 0.0;
  for (int x = -1; x <= 1; x++)
    for (int y = -1; y <= 1; y++) {
      vec2 cell = home + vec2(float(x), float(y));
      if (grainHash(cell, 7.0) < chance) continue;
      vec2 center = cell + vec2(grainHash(cell, 11.0), grainHash(cell, 17.0)),
        d = q - center;
      float size = grainHash(cell, 3.0),
        spread = radius * (0.55 + 1.1 * size * size),
        o = exp(-dot(d, d) / (spread * spread)) * (0.25 + 0.75 * size);
      if (o > light) {
        light = o;
        tone = grainHash(cell, 23.0);
      }
    }
  return light;
}
void main() {
  vec2 p = u * vec2(1.0, 0.5);
  p.y += p.x * p.x * p.x * 0.05;
  vec2 q = vec2(p.x, p.y / 0.235);
  float r = length(q),
    a = atan(q.y, q.x);
  float w = fractalNoise(vec3(q * 7.0, 1.0)) - 0.5;
  float w2 = fractalNoise(vec3(p * 22.0, 4.0)) - 0.5;
  float rr = r + w * 0.11 + w2 * 0.06;
  /* bracos em espiral: um par largo e outro mais fino por cima */
  float es = log(max(rr, 0.02)) * 3.6;
  float br = 0.5 + 0.5 * cos(2.0 * (a - es) + w * 3.0);
  float br2 = 0.5 + 0.5 * cos(3.0 * (a - es * 1.12) + 1.3 + w * 4.0);
  float arms = pow(br, 1.7) * 0.75 + pow(br2, 2.6) * 0.4;
  float disco = exp(-rr * 3.3) * smoothstep(1.04, 0.3, rr);
  float ne = fractalNoise(vec3(p * vec2(34.0, 52.0), 3.0));
  float fine = ridgedNoise(vec3(p * vec2(60.0, 96.0), 6.0));
  vec3 cor = mix(vec3(1.0, 0.7, 0.4), vec3(0.3, 0.46, 1.0), smoothstep(0.12, 0.5, rr));
  cor = mix(cor, vec3(0.5, 0.36, 1.0), smoothstep(0.5, 0.95, rr) * 0.55);
  vec3 o =
    cor *
    disco *
    (0.42 + 1.25 * arms * smoothstep(0.1, 0.36, rr)) *
    (0.4 + 0.85 * ne + 0.45 * fine) *
    1.55;
  float an = smoothstep(0.16, 0.0, abs(rr - 0.58 - 0.04 * sin(a * 2.0))) * 0.26 * (0.3 + ne);
  o += vec3(0.34, 0.58, 1.0) * an * smoothstep(0.95, 0.6, rr);
  /* faixas de poeira: mais fortes do lado de ca, castanhas onde a luz passa */
  float lado = mix(0.4, 1.0, smoothstep(0.25, -0.55, q.y));
  float po = 0.0;
  po += smoothstep(0.06, 0.0, abs(rr - 0.33 - 0.02 * sin(a * 2.0 + 1.0))) * 0.95;
  po += smoothstep(0.055, 0.0, abs(rr - 0.47 - 0.03 * cos(a))) * 0.9;
  po += smoothstep(0.045, 0.0, abs(rr - 0.215)) * 0.65;
  po += smoothstep(0.06, 0.0, abs(rr - 0.7)) * 0.6;
  po *= 0.1 + 1.25 * smoothstep(0.38, 0.6, fractalNoise(vec3(p * vec2(21.0, 38.0), 8.0)));
  o *= 1.0 - clamp(po * lado * 0.92, 0.0, 0.86);
  o *= mix(vec3(1.0), vec3(1.0, 0.62, 0.4), clamp(po * lado, 0.0, 1.0) * 0.7);
  /* bercarios de estrelas, em rosa e azul, ao longo dos bracos */
  float tone, bright;
  float region = smoothstep(0.17, 0.34, rr) * smoothstep(0.98, 0.6, rr) * (0.25 + arms);
  bright = starGrain(vec2(p.x, p.y * 1.8) * 95.0, 0.82, 0.26, tone) * region;
  o += mix(vec3(1.0, 0.24, 0.5), vec3(0.4, 0.74, 1.0), step(0.52, tone)) * bright * 0.6;
  bright = starGrain(vec2(p.x, p.y * 1.5) * 230.0 + 31.0, 0.74, 0.3, tone) * region;
  o += mix(vec3(0.6, 0.82, 1.0), vec3(1.0, 0.86, 0.7), step(0.7, tone)) * bright * 0.5;
  bright = starGrain(p * 210.0 + 77.0, 0.965, 0.22, tone);
  o += vec3(0.82, 0.9, 1.0) * bright * (disco * 1.4 + 0.04) * tone;
  /* nucleo */
  float bo = length(p / vec2(1.0, 0.62));
  o +=
    vec3(1.0, 0.8, 0.52) * (exp(-bo * 15.0) * 1.35 + exp(-bo * 6.5) * 0.2) +
    vec3(1.0, 0.94, 0.84) * exp(-bo * 52.0) * 2.2;
  o +=
    vec3(1.0, 0.9, 0.76) *
    (gs(p - vec2(0.055, -0.155), 0.015) * 1.0 + gs(p - vec2(0.055, -0.155), 0.045) * 0.16);
  vec2 k = p - vec2(-0.17, 0.205);
  k =
    mat2(
       0.8,  0.6,
      -0.6,  0.8
    ) *
    k;
  o +=
    vec3(0.86, 0.88, 1.0) *
    (gs(k / vec2(1.9, 1.0), 0.02) * 0.4 + gs(k / vec2(1.9, 1.0), 0.048) * 0.14);
  o *= smoothstep(1.0, 0.86, abs(u.x)) * smoothstep(1.0, 0.8, abs(u.y));
  o = 1.0 - exp(-o * 1.5);
  gl_FragColor = vec4(sqrt(o), 1.0);
}
