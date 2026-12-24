varying vec2 vUv;
varying vec3 vWorldPosition, vNormal, vObjectNormal;
uniform sampler2D uLabel;
uniform vec2 uSize;
uniform vec3 uColor;
/* uFocus: a pessoa aponta para a gaveta. uPulse: luz que percorre o rack. */
uniform float uFocus, uPulse, uSeed;

/* barras que sobem e descem, como o trafego de um servidor */
vec3 drawMeter(vec2 q, float H) {
  vec2 a = (q - vec2(uSize.x - 0.62, H * 0.24)) / vec2(0.5, H * 0.27);
  if (a.x < 0.0 || a.x > 1.0 || a.y < 0.0 || a.y > 1.0) return vec3(0.0);
  float bar = floor(a.x * 20.0), f = fract(a.x * 20.0);
  float level = 0.2 + 0.76 *
    (0.5 + 0.5 * sin(bar * 0.9 + uTime * (1.1 + 0.05 * uSeed) + uSeed * 3.0) *
      sin(bar * 0.37 - uTime * 0.8 + uSeed));
  float shape = smoothstep(0.14, 0.24, f) * smoothstep(0.86, 0.76, f);
  float lit = smoothstep(level + 0.03, level - 0.03, a.y);
  return mix(uColor, vec3(0.6, 0.9, 1.0), a.y * 0.7) * shape * (lit * (0.55 + 0.75 * a.y) + 0.05);
}

/* tres luzes de estado, na ponta da gaveta */
vec3 drawStatusLights(vec2 q, float H) {
  vec3 light = vec3(0.0);
  vec2 l = (q - vec2(uSize.x - 0.072, H * 0.5)) / 0.02;
  for (int i = 0; i < 3; i++) {
    float d = length(l - vec2(0.0, float(i - 1) * 2.8));
    float blink = 0.5 + 0.5 *
      step(0.4, random(vec2(floor(uTime * (2.0 + float(i) * 1.7) + uSeed * 7.0), uSeed + float(i))));
    vec3 color = i == 0 ? vec3(1.0, 0.55, 0.16) : i == 1 ? vec3(0.22, 0.66, 1.0) : vec3(0.2, 1.0, 0.5);
    light += color * (smoothstep(0.66, 0.36, d) * 1.4 + exp(-d * d * 0.9) * 0.45) * blink;
  }
  return light;
}

vec3 drawFront(vec2 q, vec3 N, vec3 v) {
  float H = uSize.y;
  vec2 m = min(q, uSize - q);
  float edge = min(m.x, m.y);
  vec3 c = mix(vec3(0.006, 0.018, 0.07), vec3(0.018, 0.056, 0.18), vUv.y);
  c += uColor * (0.012 + 0.06 * uFocus);

  /* nicho iluminado atras do simbolo, com a grade de ventilacao */
  vec2 symbol = q - vec2(H * 0.6, H * 0.5);
  float niche = length(symbol) / H;
  c += uColor * (exp(-niche * niche * 5.5) * (0.42 + 0.35 * uFocus + 0.35 * uPulse));
  c += uColor * smoothstep(0.03, 0.0, abs(niche - 0.46)) * (0.18 + 0.3 * uFocus + 0.4 * uPulse);
  float hole = smoothstep(0.45, 0.25, length(fract(q * 46.0) - 0.5));
  c *= 1.0 - 0.5 * hole * smoothstep(0.46, 0.4, niche);

  /* vidro: brilho no alto e um reflexo diagonal que acompanha a camera */
  float sheen = q.x * 0.5 + q.y * 1.1 - vWorldPosition.y * 0.2 + v.x * 1.6;
  c += vec3(0.08, 0.17, 0.4) * exp(-pow((fract(sheen * 0.42) - 0.5) * 7.0, 2.0)) * 0.55;
  c += vec3(0.16, 0.32, 0.7) * smoothstep(0.03, 0.0, abs(uSize.y - q.y - 0.012)) * 0.35;

  vec3 frame = mix(vec3(0.34, 0.6, 1.0), uColor, 0.7);
  c += frame * (smoothstep(0.011, 0.005, edge) * (0.95 + uFocus * 1.2 + uPulse * 0.8) + exp(-edge * 26.0) * (0.1 + 0.25 * uFocus));
#ifdef HAS_METER
  c += drawMeter(q, H);
#endif
  return c + drawStatusLights(q, H);
}

void main() {
  vec3 N = normalize(vNormal), v = normalize(uCameraPosition - vWorldPosition);
  if (vObjectNormal.z < 0.5) {
    vec3 side = vec3(0.07, 0.1, 0.18) * (1.0 + max(N.y, 0.0) * 2.4) + uColor * (0.05 + 0.2 * uFocus);
    gl_FragColor = vec4(toneMap(addAir(side, distance(vWorldPosition, uCameraPosition))), 1.0);
    return;
  }
  vec3 c = toneMap(addAir(drawFront(vUv * uSize, N, v), distance(vWorldPosition, uCameraPosition)));
  /* o texto entra depois do ajuste de tom, para ficar branco de verdade */
  vec4 label = texture2D(uLabel, vUv, -0.8);
  gl_FragColor = vec4(mix(c, label.rgb / max(label.a, 0.001), label.a), 1.0);
}
