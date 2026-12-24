uniform float uSeaHeight;
vec3 waveField(vec2 p, float lod) {
  float f = 0.26,
    a = 0.3,
    h = 0.0,
    an = 0.7;
  vec2 g = vec2(0.0);
  for (int i = 0; i < WAVE_COUNT; i++) {
    vec2 d = vec2(sin(an), cos(an));
    float x = dot(d, p) * f + uTime * sqrt(f * 5.2),
      w = exp(sin(x) - 1.0),
      k = a / (1.0 + lod * f * f);
    if (lod * f * f > 24.0) break;
    g += d * f * k * w * cos(x);
    h += k * (w - 0.466);
    p += d * w * cos(x) * a * -0.55;
    an += 2.17;
    f *= 1.42;
    a *= 0.7;
  }
  return vec3(g, h) * uSeaHeight;
}
