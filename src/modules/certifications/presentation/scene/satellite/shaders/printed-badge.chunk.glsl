uniform sampler2D uNoise;
uniform float uProgress;
/* abaixo da linha o selo esta pronto; acima, so o holograma */
void finishBadge(vec3 image, vec2 v, inout vec3 k, inout float al) {
  float m = al,
    d = getHexagonDistance((v - 0.5) * 2.0);
  float y = v.y,
    n = texture2D(uNoise, v * 2.0 + uTime * 0.1).r;
  float pr = uProgress + (n - 0.5) * 0.03;
  float f = smoothstep(pr + 0.01, pr - 0.01, y);
  vec2 g = abs(fract(v * vec2(14.0, 14.0)) - 0.5);
  float gr = smoothstep(0.4, 0.49, max(g.x, g.y));
  vec3 ho =
    vec3(0.12, 0.38, 0.95) * (0.22 + gr * 0.75 + 0.25 * sin(y * 90.0 - uTime * 5.0)) + image * 0.16;
  k = mix(ho, k, f);
  al = m * mix(0.34 + gr * 0.3, 1.0, f);
  k += vec3(1.0, 0.7, 0.36) * exp(-pow((y - pr) * 46.0, 2.0)) * 2.2;
  al = max(al, m * exp(-pow((y - pr) * 46.0, 2.0)));
  k += vec3(0.4, 0.8, 1.0) * smoothstep(0.9, 0.965, d) * 0.9;
}
