uniform sampler2D uNoise;
vec3 getReflectedSky(vec3 r) {
  float n = texture2D(uNoise, r.xy * 0.33 + r.z * 0.21).r,
    m = texture2D(uNoise, r.yx * 0.9 + 0.3).r;
  vec3 c = mix(vec3(0.1, 0.1, 0.17), vec3(0.3, 0.26, 0.42), smoothstep(0.35, 0.75, n));
  c = mix(c, vec3(0.2, 0.42, 0.85), smoothstep(-0.05, -0.7, r.y));
  c += vec3(1.0, 0.95, 0.88) * (exp(-pow((r.y - 0.42 - r.x * 0.35) * 3.6, 2.0)) * (0.55 + 0.5 * m));
  c +=
    vec3(1.0, 0.98, 0.92) *
    exp(-pow(length(r - normalize(vec3(-0.5, 0.62, 0.6))) * 4.2, 2.0)) *
    1.5;
  return c;
}
