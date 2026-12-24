/* as duas linhas de luz do teto: claridade e reflexo em qualquer superficie do corredor */
vec3 getCeilingLight(vec3 world, vec3 N, vec3 v, float gloss) {
  vec3 light = vec3(0.0);
  vec3 r = reflect(-v, N);
  for (int i = 0; i < 2; i++) {
    vec2 toLamp = vec2(i == 0 ? -0.62 : 0.62, 3.06) - world.xy;
    float d = length(toLamp);
    vec2 L = toLamp / d;
    light += vec3(0.5, 0.7, 1.0) * max(dot(N.xy, L), 0.0) * 1.35 / (1.0 + d * d * 0.32);
    float along = max(dot(r.xy, L), 0.0);
    float miss = length(r.xy - L * along);
    light += vec3(0.6, 0.8, 1.0) * exp(-miss * miss * 46.0) * gloss * step(0.05, along);
  }
  return light;
}
