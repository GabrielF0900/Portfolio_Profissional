varying vec2 vUv;
varying vec3 vViewNormal, vViewPosition;
uniform float uTime, uOpacity;
void main() {
  vec2 g = vUv * vec2(4.0, 6.0),
    f = abs(fract(g) - 0.5),
    id = floor(g);
  float n = fract(sin(dot(id, vec2(12.9, 78.2))) * 43758.5);
  vec3 E = normalize(vViewNormal);
  if (E.z < 0.0) E = -E;
  /* cada celula fica um fio fora do plano, e por isso brilha em um momento diferente */
  E = normalize(E + vec3(n - 0.5, fract(n * 7.0) - 0.5, 0.0) * 0.1);
  vec3 r = reflect(normalize(vViewPosition), E);
  vec3 c = mix(vec3(0.012, 0.06, 0.34), vec3(0.03, 0.22, 0.78), n * 0.55 + vUv.y * 0.45);
  c += vec3(0.32, 0.1, 0.7) * pow(1.0 - n, 3.0) * 0.35;
  c +=
    vec3(0.12, 0.4, 1.0) * pow(1.0 - E.z, 2.0) * 0.9 +
    vec3(0.75, 0.88, 1.0) * pow(max(dot(r, normalize(vec3(-0.5, 0.7, 0.5))), 0.0), 18.0) * 1.7;
  /* luz do Sol que atravessa o painel, celula por celula */
  float sweep = (id.x / 4.0 + id.y / 6.0 * 0.5 - mod(uTime * 0.22, 2.6) + 0.5) * 5.0;
  c += vec3(0.35, 0.72, 1.0) * exp(-sweep * sweep) * (0.45 + 0.5 * n);
  /* fios condutores finos dentro da celula e a grade clara em volta */
  float w = fwidth(g.x) * 1.2,
    bus = smoothstep(w, 0.0, abs(f.x - 0.2)) * smoothstep(0.5, 0.1, w);
  c = mix(c, vec3(0.42, 0.66, 1.0), bus * 0.42);
  float l = smoothstep(0.45, 0.475, max(f.x, f.y));
  c = mix(c, vec3(0.7, 0.84, 1.0), l * 0.78);
  float b = smoothstep(0.482, 0.49, max(abs(vUv.x - 0.5), abs(vUv.y - 0.5)));
  c = mix(c, vec3(0.86, 0.92, 1.0), b);
  gl_FragColor = vec4(pow(1.0 - exp(-c * 1.9), vec3(0.8)), smoothstep(0.0, 0.5, uOpacity));
}
