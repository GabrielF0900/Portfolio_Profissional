varying vec3 vPosition;
varying float vCrest;
uniform vec4 uBoat;
uniform vec2 uPortraitPosition, uLighthousePosition;
/* inclinacao de um relevo suave de ruido, calculada sem ler os vizinhos */
vec2 noiseSlope(vec2 p) {
  vec2 i = floor(p),
    f = fract(p),
    u = f * f * (3.0 - 2.0 * f),
    du = 6.0 * f * (1.0 - f);
  float a = hash(i),
    b = hash(i + vec2(1.0, 0.0)),
    c = hash(i + vec2(0.0, 1.0)),
    e = hash(i + vec2(1.0, 1.0));
  return du * vec2(mix(b - a, e - c, u.y), mix(c - a, e - b, u.x));
}
/* marolas em tres tamanhos: cada uma some quando fica menor que um ponto da tela */
vec2 ripples(vec2 p, float d) {
  vec2 g = vec2(0.0);
  if (d > 500.0) return g;
  g += noiseSlope(p * 1.5 + uTime * vec2(0.34, 0.5)) * 0.115 / (1.0 + d * 0.012);
  if (d < 130.0)
    g +=
      noiseSlope(mat2(0.8, 0.6, -0.6, 0.8) * p * 3.9 - uTime * vec2(0.8, 0.5)) *
      0.1 /
      (1.0 + d * 0.045);
  if (d < 42.0)
    g +=
      noiseSlope(mat2(0.6, -0.8, 0.8, 0.6) * p * 9.7 + uTime * vec2(1.1, -1.3)) *
      0.075 *
      smoothstep(42.0, 6.0, d);
  return g;
}
/* pontos de luz que acendem e apagam na agua, do mesmo tamanho em qualquer distancia */
float glints(vec2 p, float d) {
  float level = log2(max(d, 4.0)) - 1.6,
    whole = floor(level),
    o = 0.0;
  for (int i = 0; i < 2; i++) {
    float scale = 7.0 / exp2(whole + float(i));
    vec2 q = p * scale * vec2(1.0, 0.6),
      cell = floor(q),
      f = fract(q) - 0.5;
    float seed = hash(cell + whole + float(i)),
      twinkle = pow(0.5 + 0.5 * sin(uTime * (1.6 + 2.6 * seed) + seed * 90.0), 7.0);
    vec2 shift = vec2(fract(seed * 7.3), fract(seed * 13.7)) * 0.5 - 0.25;
    f = (f - shift) * vec2(1.0, 1.6);
    o +=
      exp(-dot(f, f) * 46.0) *
      twinkle *
      step(0.35, fract(seed * 31.1)) *
      (i == 0 ? 1.0 - fract(level) : fract(level));
  }
  return o;
}
void main() {
  vec3 v = vPosition - uCameraPosition;
  float d = length(v);
  v /= d;
  float fd = 1.0 / (1.0 + d * d * 0.00035);
  vec3 o = waveField(vPosition.xz, d * 0.03);
  vec2 g = o.xy * mix(0.85, 1.0, uDawn);
  g += ripples(vPosition.xz, d);
  float shine = d < 500.0 ? glints(vPosition.xz, d) : 0.0;
  vec3 N = normalize(vec3(-g.x * fd, 1.0, -g.y * fd));
  vec3 r = reflect(v, N);
  r.y = abs(r.y) + 0.004;
  r = normalize(r);
  float ct = max(dot(-v, N), 0.0),
    fr = 0.02 + 0.98 * pow(1.0 - ct, 5.0);
  fr = min(fr, 0.82);
  vec3 fundo = mix(vec3(0.001, 0.014, 0.034), vec3(0.012, 0.062, 0.1), uDawn);
  /* luz que atravessa a crista da onda */
  float cri = smoothstep(0.02, 0.34, vCrest + o.z * 0.35);
  fundo +=
    mix(vec3(0.003, 0.045, 0.07), vec3(0.34, 0.36, 0.26), uDawn) *
    cri *
    (0.25 +
      0.75 * pow(max(dot(v, normalize(vec3(uSunDirection.x, 0.0, uSunDirection.z))), 0.0), 2.0)) *
    0.55;
  vec3 c = skyColor(r) * fr * 1.06 + fundo;
  float az = atan(r.x, -r.z);
  float co =
    pow(valueNoise(vec2(az * 95.0, 1.0)), 5.0) * 2.4 +
    pow(valueNoise(vec2(az * 260.0, 4.0)), 6.0) * 2.0;
  c +=
    vec3(1.0, 0.6, 0.28) *
    co *
    exp(-r.y * r.y * 160.0) *
    coastGlow(r) *
    uCityLights *
    0.55 *
    exp(-max(uCameraPosition.y - 5.0, 0.0) * 0.35) *
    (1.0 - uDawn * 0.8);
  vec3 lp = normalize(uLampPosition - vPosition);
  float la = max(
    dot(normalize(vec3(r.x, r.y * 0.34, r.z)), normalize(vec3(lp.x, lp.y * 0.34, lp.z))),
    0.0
  );
  c += vec3(1.0, 0.8, 0.48) * (pow(la, 700.0) * 1.6 + pow(la, 60.0) * shine * 1.4) * uCityLights;
  vec2 fl = vPosition.xz - uLampPosition.xz;
  float fc = dot(normalize(fl), normalize(uBeamDirection.xz));
  c +=
    vec3(1.0, 0.84, 0.56) *
    smoothstep(0.985, 0.9995, fc) *
    exp(-length(fl) * 0.035) *
    uCityLights *
    (0.05 + 0.4 * max(N.x * uBeamDirection.x + N.z * uBeamDirection.z + 0.06, 0.0)) *
    (1.0 - uDawn * 0.85);
  /* caminho do sol, com cintilacao */
  if (uDawn > 0.01) {
    float s0 = max(dot(r, uSunDirection), 0.0);
    float ci =
      0.45 +
      1.3 *
        pow(
          valueNoise(vPosition.xz * vec2(7.0, 7.0) + uTime * 1.7) *
            valueNoise(vPosition.xz * 13.0 - uTime * 2.1),
          1.6
        ) *
        3.0;
    c +=
      uDawn *
      (vec3(1.0, 0.58, 0.24) * pow(s0, 70.0) * 0.85 * ci +
        vec3(1.0, 0.9, 0.7) * pow(s0, 900.0) * 3.2 * ci +
        vec3(1.0, 0.86, 0.6) * (pow(s0, 16.0) * 1.5 + 0.1) * shine);
  }
  vec2 rf = vPosition.xz - uPortraitPosition;
  if (uPortraitGlow > 0.001) c +=
    vec3(0.16, 0.42, 1.0) *
    exp(-dot(rf, rf) * 0.16) *
    uPortraitGlow *
    (0.2 + 0.5 * valueNoise(vPosition.xz * 4.0 + uTime) + 2.2 * shine);
  c += vec3(0.4, 0.66, 1.0) * shine * 0.16 * (1.0 - uDawn);
  vec2 q0 = vPosition.xz - uLighthousePosition;
  if (dot(q0, q0) < 170.0) {
    vec2 q = (vPosition.xz - uLighthousePosition) / vec2(8.2, 6.6);
    float bo = length(q) + valueNoise(vPosition.xz * 1.2) * 0.12;
    c +=
      vec3(0.62, 0.72, 0.85) *
      smoothstep(1.32, 1.02, bo + 0.1 * sin(uTime * 0.8 + valueNoise(vPosition.xz * 0.7) * 6.0)) *
      valueNoise(vPosition.xz * 3.4 + uTime * 0.4) *
      (0.2 + uDawn * 0.3);
  }
  /* espuma: cristas perto da camera e esteira do barco */
  if (d < 90.0) {
    vec3 esp = mix(vec3(0.2, 0.28, 0.42), vec3(1.0, 0.76, 0.6), uDawn);
    float re =
      valueNoise(vPosition.xz * 6.0 + uTime * 0.5) * 0.6 +
      valueNoise(vPosition.xz * 15.0 - uTime * 0.7) * 0.4;
    float ef =
      smoothstep(0.34, 0.6, vCrest + o.z * 0.35 + re * 0.12) *
      smoothstep(0.42, 0.75, re) *
      exp(-d * 0.03) *
      0.42;
    vec2 b = vPosition.xz - uBoat.xy;
    float ex = -dot(b, uBoat.zw),
      ey = dot(b, vec2(-uBoat.w, uBoat.z));
    float es = smoothstep(-2.3, -1.0, ex) * exp(-max(ex, 0.0) * 0.16);
    float vv = abs(ey) - (0.45 + max(ex + 1.2, 0.0) * 0.2);
    ef +=
      es *
      (exp(-vv * vv * 16.0) * 0.75 + exp(-ey * ey * 3.2) * smoothstep(1.2, 2.2, ex) * 0.55) *
      smoothstep(0.3, 0.72, re);
    c += esp * ef;
  }
  c = mix(
    skyColor(normalize(vec3(v.x, 0.008, v.z))),
    c,
    (1.0 - smoothstep(420.0, 1250.0, d)) *
      exp(-d * mix(0.0065, 0.0052, uDawn) / (1.0 + max(uCameraPosition.y - 6.0, 0.0) * 0.07))
  );
  gl_FragColor = vec4(toneMap(c), 1.0);
}
