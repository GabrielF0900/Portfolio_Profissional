varying vec2 vUv;
varying vec3 vWorldPosition;
uniform sampler2D uDayMap, uCloudMap, uNightLightsMap, uReliefMap;
uniform vec3 uSunDirection, uCameraPosition;
uniform float uTime, uVisibility, uVerticalShift, uProximity, uAuroraBoost;
uniform sampler2D uNoise;
float hash(vec2 cell) {
  return fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.5453);
}
/* leitura cubica: as luzes ficam redondas, e nao quadradas, quando a camera chega perto */
float readNightLights(vec2 q) {
  vec2 size = vec2(2048.0, 1024.0),
    p = q * size - 0.5,
    f = fract(p);
  p -= f;
  vec2 w0 = f * (-0.5 + f * (1.0 - 0.5 * f)),
    w1 = 1.0 + f * f * (-2.5 + 1.5 * f),
    w3 = f * f * (-0.5 + 0.5 * f),
    w2 = 1.0 - w0 - w1 - w3,
    w12 = w1 + w2,
    a = (p - 0.5) / size,
    b = (p + 0.5 + w2 / w12) / size,
    c = (p + 2.5) / size;
  return max(
    texture2D(uNightLightsMap, b).r * w12.x * w12.y +
      texture2D(uNightLightsMap, vec2(b.x, a.y)).r * w12.x * w0.y +
      texture2D(uNightLightsMap, vec2(b.x, c.y)).r * w12.x * w3.y +
      texture2D(uNightLightsMap, vec2(a.x, b.y)).r * w0.x * w12.y +
      texture2D(uNightLightsMap, vec2(c.x, b.y)).r * w3.x * w12.y,
    0.0
  );
}
float cloudCoverage(vec2 q) {
  return max(
    texture2D(uCloudMap, q).r,
    texture2D(uCloudMap, vec2(0.63 - q.x, 1.0 - q.y) + vec2(uTime * 0.0011, 0.0)).r * 0.92
  );
}
/* tufos: tres tamanhos de detalhe que se movem em velocidades diferentes */
float cloudPuffs(vec2 w) {
  float a = texture2D(uNoise, w * 9.0 + uTime * vec2(0.003, 0.0008)).b,
    puff = texture2D(uNoise, w.yx * 31.0 + uTime * vec2(-0.005, 0.007)).b;
  float o = a * 0.6 + puff * 0.4;
  if (uProximity > 0.01)
    o = mix(
      o,
      a * 0.56 + puff * 0.32 + texture2D(uNoise, w * 96.0 + uTime * vec2(0.009, 0.014)).r * 0.12,
      uProximity
    );
  return o;
}
void main() {
  vec3 N = normalize(vWorldPosition),
    v = normalize(uCameraPosition - vWorldPosition);
  float s = dot(N, uSunDirection),
    dia = smoothstep(-0.1, 0.38, s);
  vec3 le = normalize(cross(vec3(0.0, 1.0, 0.0), N)),
    no = cross(N, le);
  vec2 W = vUv * vec2(2.0, 1.0);
  float cl0 = max(sqrt(1.0 - N.y * N.y), 0.12);
  /* vento: faixas por latitude e redemoinhos. Duas copias defasadas se revezam, e a nuvem se deforma sem nunca reiniciar */
  float e0 = 0.03;
  vec2 wv = vUv * vec2(3.0, 1.5) + uTime * 0.0005;
  float r0 = textureLod(uNoise, wv, 4.5).r;
  vec2 cur =
    vec2(
      textureLod(uNoise, wv + vec2(0.0, e0), 4.5).r - r0,
      r0 - textureLod(uNoise, wv + vec2(e0, 0.0), 4.5).r
    ) /
    e0;
  vec2 ve = vec2(-cos(N.y * 7.5) * 0.55, 0.0) + cur * 0.22;
  float f1 = fract(uTime / 46.0),
    f2 = fract(uTime / 46.0 + 0.5),
    pe = abs(1.0 - 2.0 * f1);
  vec2 q = vec2(vUv.x + uTime * 0.00045, vUv.y),
    d1 = -ve * (f1 - 0.5) * 0.0125,
    d2 = -ve * (f2 - 0.5) * 0.0125;
  float base = mix(cloudCoverage(q + d1), cloudCoverage(q + d2), pe);
  vec2 wd = W + mix(d1, d2, pe) * vec2(1.2, 0.6);
  float tu = cloudPuffs(wd);
  vec2 Ls = vec2(dot(uSunDirection, le) / (6.2832 * cl0), dot(uSunDirection, no) / 3.1416);
  float ali = 1.0 / max(s + 0.22, 0.22);
  float ero = mix(0.46, 0.72, uProximity);
  float nu = clamp((base * 1.1 - (1.0 - tu) * ero * (1.15 - base)) / (1.0 - ero * 0.42), 0.0, 1.0);
  vec2 ps = Ls * 0.0052 * ali;
  float bs = max(texture2D(uCloudMap, q + mix(d1, d2, pe) + ps).r, base * 0.6),
    tl = cloudPuffs(wd + Ls * vec2(2.0, 1.0) * mix(0.005, 0.0016, uProximity));
  float relv = clamp((tu - tl) * 2.6 + (base - bs) * 0.5, -0.6, 0.6),
    so = clamp((bs * 1.1 - (1.0 - tl) * ero * (1.15 - bs)) / (1.0 - ero * 0.42), 0.0, 1.0);
  /* fiapos altos */
  float fi =
    smoothstep(
      0.5,
      0.86,
      texture2D(
        uNoise,
        vec2(W.x * 2.3 + W.y * 1.1, W.y * 10.0) + cur * 0.05 + uTime * vec2(0.0022, 0.0)
      ).g
    ) *
    smoothstep(0.35, 0.7, texture2D(uNoise, W * 1.7 + 0.37).r) *
    0.2 *
    (1.0 - 0.7 * uProximity);
  /* o litoral ganha recortes finos quando a camera chega perto */
  vec2 coast =
    vUv +
    (texture2D(uNoise, W * 21.0).rg - 0.5) * vec2(0.0024, 0.0048) * uProximity +
    (texture2D(uNoise, W * 73.0).rg - 0.5) * vec2(0.0009, 0.0018) * uProximity;
  vec3 c = texture2D(uDayMap, coast).rgb;
  c *= c;
  float agua = smoothstep(0.02, 0.1, c.b - c.r);
  float cz = dot(c, vec3(0.3, 0.55, 0.15));
  /* relevo: inclina a luz do sol com a altura do terreno */
  float e = 1.0 / 2048.0;
  float h0 = texture2D(uReliefMap, vUv).r;
  vec2 gr = vec2(
    texture2D(uReliefMap, vUv + vec2(e, 0.0)).r - h0,
    texture2D(uReliefMap, vUv + vec2(0.0, e * 2.0)).r - h0
  );
  vec3 Nr = normalize(N - (le * gr.x + no * gr.y) * 3.4 * (1.0 - agua));
  vec2 gx = dFdx(W),
    gy = dFdy(W);
  if (agua < 0.98) {
    float gm = textureGrad(uNoise, W * 46.0, gx * 46.0, gy * 46.0).r,
      gf = textureGrad(uNoise, W.yx * 170.0, gx.yx * 170.0, gy.yx * 170.0).a;
    float g2 = textureGrad(uNoise, W * 46.0 + Ls * 0.05, gx * 46.0, gy * 46.0).r;
    c *= mix(
      1.0,
      (0.74 + 0.52 * gm) * (0.86 + 0.28 * gf) * clamp(1.0 + (gm - g2) * 3.0, 0.6, 1.5),
      (1.0 - agua) * mix(0.45, 1.0, uProximity)
    );
  }
  float re = clamp(1.0 + (dot(Nr, uSunDirection) - s) * 1.7, 0.35, 1.8);
  vec3 mar = mix(vec3(0.0015, 0.02, 0.105), vec3(0.002, 0.082, 0.25), smoothstep(0.05, 0.2, cz));
  {
    vec3 cb = texture2D(uDayMap, coast, 4.0).rgb;
    cb *= cb;
    float cos1 = agua * (1.0 - smoothstep(0.0, 0.085, cb.b - cb.r));
    mar += vec3(0.0, 0.21, 0.22) * cos1 * cos1;
    mar *= 0.62 + 0.8 * texture2D(uNoise, W * 7.0 + cur * 0.03).g;
  }
  vec3 terr = max(mix(vec3(cz), c, 1.3), 0.0) * vec3(1.06, 1.02, 0.8) * 1.08 * re;
  c = mix(terr, mar, agua);
  vec3 h = normalize(uSunDirection + v);
  vec3 quente = mix(mix(vec3(1.0, 0.56, 0.3), vec3(1.0, 0.8, 0.62), uProximity), vec3(1.0), smoothstep(0.0, 0.26, s));
  vec3 o = c * quente * (1.0 - so * mix(0.62, 0.42, uProximity)) * dia * (1.26 + 0.16 * uProximity);
  vec2 on = vec2(0.0);
  if (agua * dia > 0.02) {
    float k1 = mix(60.0, 150.0, uProximity);
    on =
      vec2(
        textureGrad(uNoise, W * k1 + uTime * vec2(0.006, 0.004), gx * k1, gy * k1).a,
        textureGrad(
          uNoise,
          W.yx * k1 * 1.26 - uTime * vec2(0.005, 0.007),
          gx.yx * k1 * 1.26,
          gy.yx * k1 * 1.26
        ).a
      ) -
      0.5;
  }
  float br = max(dot(normalize(N + (le * on.x + no * on.y) * 0.1 * agua), h), 0.0);
  o +=
    agua *
    (pow(br, 420.0) * 0.34 + pow(br, 60.0) * 0.045) *
    vec3(1.0, 0.84, 0.62) *
    dia *
    (1.0 - nu);
  float cl = smoothstep(mix(0.04, 0.2, uProximity), mix(0.62, 0.46, uProximity), nu);
  vec3 cn =
    mix(
      mix(vec3(1.0, 0.5, 0.3), vec3(1.0, 0.8, 0.68), uProximity),
      vec3(0.98, 0.99, 1.0),
      smoothstep(0.0, 0.24, s)
    ) *
    (dia * (1.02 + 0.3 * uProximity) + 0.0018) *
    /* a sombra das nuvens e azul, como o ceu que a ilumina, e nao cinza */
    mix(mix(vec3(0.5, 0.63, 0.92), vec3(0.6, 0.76, 1.04), uProximity), vec3(1.0), clamp(0.72 + relv * 1.7 + 0.16 * nu, 0.0, 1.12));
  o = mix(o, cn * vec3(0.92, 0.96, 1.04), fi * (1.0 - cl));
  o = mix(o, cn, cl * 0.95);
  o += vec3(1.0, 0.36, 0.12) * exp(-pow((s - 0.02) / 0.06, 2.0)) * (0.012 + nu * 0.1);
  float noite = 1.0 - smoothstep(-0.16, 0.1, s);
  if (noite > 0.01) {
    float lu = readNightLights(vUv);
    float ci =
      0.86 +
      0.14 *
        sin(uTime * (1.0 + hash(floor(vUv * 900.0)) * 3.0) + hash(floor(vUv * 900.0) + 3.0) * 40.0);
    float hl = texture2D(uNightLightsMap, vUv, 3.5).r;
    lu = pow(smoothstep(0.24, 1.0, lu), 1.1);
    {
      float rua =
        smoothstep(0.4, 0.74, texture2D(uNoise, W * 210.0).a) * 1.5 +
        smoothstep(0.5, 0.9, hl) * 0.5;
      lu *= mix(0.8, 0.25 + rua, uProximity);
    }
    o +=
      (mix(vec3(1.0, 0.46, 0.14), vec3(1.0, 0.86, 0.62), lu) * lu * 2.7 * ci +
        vec3(1.0, 0.46, 0.14) * hl * hl * 0.6) *
      noite *
      (1.0 - cl * 0.6);
    o +=
      c * noite * vec3(0.05, 0.09, 0.19) * 0.6 +
      vec3(0.0003, 0.001, 0.0032) * noite +
      cl * vec3(0.0035, 0.006, 0.014) * noite;
    /* relampagos dentro das nuvens */
    vec2 g = vUv * vec2(64.0, 32.0),
      ci2 = floor(g);
    float rd = hash(ci2),
      tt = uTime * 0.55 + rd * 9.0,
      k = floor(tt),
      f = fract(tt);
    if (hash(ci2 + k * 1.7) > 0.9) {
      vec2 ce = ci2 + 0.3 + 0.4 * vec2(hash(ci2 + k), hash(ci2 - k));
      float r2 = dot(g - ce, g - ce);
      vec2 bw = abs(g - ci2 - 0.5);
      float fl =
        (exp(-f * 16.0) + exp(-abs(f - 0.16) * 34.0) * 0.8) *
        smoothstep(0.5, 0.25, bw.x) *
        smoothstep(0.5, 0.25, bw.y) *
        (1.0 - uProximity * 0.75);
      o +=
        vec3(0.55, 0.7, 1.0) *
        fl *
        exp(-r2 * 9.0) *
        smoothstep(0.05, 0.6, nu) *
        noite *
        1.5 *
        step(abs(N.y), 0.72);
    }
  }
  float al = abs(N.y);
  if (al > 0.78)
    o +=
      auroraLight(N, uTime) *
      (1.0 - smoothstep(-0.12, 0.22, s) * (1.0 - 0.6 * uAuroraBoost)) *
      (0.62 + 1.3 * uAuroraBoost);
  float f = 1.0 - max(dot(N, v), 0.0);
  float lit = smoothstep(-0.28, 0.45, s);
  o +=
    vec3(0.05, 0.32, 1.0) * pow(f, 3.4) * lit * 0.95 +
    vec3(0.42, 0.76, 1.0) * pow(f, 9.0) * lit * 0.85 +
    vec3(0.02, 0.06, 0.2) * pow(f, 4.2) * 0.6;
  o = 1.0 - exp(-o * 1.72);
  /* cor mais viva e sombras mais fundas, sem estourar as nuvens */
  o = max(mix(vec3(dot(o, vec3(0.3, 0.59, 0.11))), o, 1.2), 0.0);
  gl_FragColor = vec4(pow(o, vec3(0.4545)) * uVisibility, 1.0);
}
