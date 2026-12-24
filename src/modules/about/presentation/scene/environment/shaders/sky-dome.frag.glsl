varying vec3 vDirection;
float fractalNoise(vec2 p) {
  float s = 0.0,
    a = 0.5;
  for (int i = 0; i < 4; i++) {
    s += a * valueNoise(p);
    p =
      mat2(
         0.8, -0.6,
         0.6,  0.8
      ) *
        p *
        2.07 +
      3.0;
    a *= 0.5;
  }
  return s;
}
void main() {
  vec3 e = normalize(vDirection);
  vec3 c = skyColor(e);
  if (uDawn > 0.01 && e.y > 0.0) {
    vec2 q = e.xz / (e.y + 0.1) * vec2(0.62, 0.62);
    q += uTime * vec2(0.01, 0.004);
    float w0 = fractalNoise(q * 0.7 + 4.0) * 0.9,
      n = fractalNoise(q + w0),
      n1 = fractalNoise(q + w0 + normalize(uSunDirection.xz) * 0.16);
    float k =
      smoothstep(0.44, 0.72, n) *
      smoothstep(0.0, 0.07, e.y) *
      (1.0 - smoothstep(0.55, 0.95, e.y) * 0.5);
    float so = max(dot(e, uSunDirection), 0.0);
    float lu = clamp((n - n1) * 4.0 + 0.42, 0.0, 1.0);
    vec3 z = mix(
      vec3(0.26, 0.13, 0.3),
      mix(vec3(1.0, 0.44, 0.3), vec3(1.0, 0.74, 0.4), pow(so, 4.0)),
      lu
    );
    z *= 0.62 + 0.75 * pow(so, 3.0);
    c = mix(c, z, k * 0.8 * uDawn);
  }
  c = toneMap(c);
  c += (hash(gl_FragCoord.xy) - 0.5) / 255.0;
  float y = normalize(vDirection).y;
  gl_FragColor = vec4(
    c,
    clamp(max(max(c.r, max(c.g, c.b)) * 0.9, exp(-max(y, 0.0) * 15.0)), 0.0, 1.0)
  );
}
