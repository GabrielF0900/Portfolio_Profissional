varying vec3 vPosition;
varying float vCrest;
uniform vec4 uBoat;
uniform vec2 uPortraitPosition, uLighthousePosition;
void main() {
  vec3 v = vPosition - uCameraPosition;
  float d = length(v);
  v /= d;
  float fd = 1.0 / (1.0 + d * d * 0.00035);
  vec3 o = waveField(vPosition.xz, d * 0.03);
  vec2 g = o.xy * mix(0.85, 1.0, uDawn);
  g +=
    (vec2(
      valueNoise(vPosition.xz * 5.2 + uTime * 0.9),
      valueNoise(vPosition.xz * 5.2 - uTime * 0.8 + 7.0)
    ) -
      0.5) *
    0.16 /
    (1.0 + d * 0.05);
  vec3 N = normalize(vec3(-g.x * fd, 1.0, -g.y * fd));
  vec3 r = reflect(v, N);
  r.y = abs(r.y) + 0.004;
  r = normalize(r);
  float ct = max(dot(-v, N), 0.0),
    fr = 0.02 + 0.98 * pow(1.0 - ct, 5.0);
  fr = min(fr, 0.82);
  vec3 fundo = mix(vec3(0.001, 0.008, 0.022), vec3(0.022, 0.04, 0.07), uDawn);
  /* luz que atravessa a crista da onda */
  float cri = smoothstep(0.02, 0.34, vCrest + o.z * 0.35);
  fundo +=
    mix(vec3(0.002, 0.02, 0.034), vec3(0.62, 0.3, 0.13), uDawn) *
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
  c += vec3(1.0, 0.8, 0.48) * pow(la, 700.0) * 1.6 * uCityLights;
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
        vec3(1.0, 0.9, 0.7) * pow(s0, 900.0) * 3.2 * ci);
  }
  vec2 rf = vPosition.xz - uPortraitPosition;
  c +=
    vec3(0.16, 0.42, 1.0) *
    exp(-dot(rf, rf) * 0.16) *
    uPortraitGlow *
    (0.2 + 0.5 * valueNoise(vPosition.xz * 4.0 + uTime));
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
