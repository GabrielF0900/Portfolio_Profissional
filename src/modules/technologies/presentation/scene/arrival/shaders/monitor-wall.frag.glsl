varying vec2 vUv;
varying vec3 vNormal, vWorldPosition;
/* seis paineis: graficos de linha, de trafego, e de barras, de carga dos servidores */
void main() {
  vec2 m = min(vUv, 1.0 - vUv) * vec2(3.4, 1.5);
  vec2 grid = vUv * vec2(3.0, 2.0), cell = floor(grid), f = fract(grid);
  float pixel = fwidth(vUv.x) * 3.0;
  vec3 c = vec3(0.012, 0.04, 0.12);
  float card = step(0.06, f.x) * step(f.x, 0.94) * step(0.09, f.y) * step(f.y, 0.91);
  c += card * vec3(0.014, 0.045, 0.12);
  vec2 g = (f - vec2(0.12, 0.16)) / vec2(0.76, 0.66);
  if (g.x > 0.0 && g.x < 1.0 && g.y > 0.0 && g.y < 1.0) {
    float k = random(cell);
    if (k > 0.5) {
      float y = 0.45 + 0.22 * sin(g.x * 9.0 + uTime * 0.7 + k * 9.0) +
        0.12 * sin(g.x * 23.0 - uTime * 1.1);
      c += vec3(0.25, 0.85, 1.2) * smoothstep(0.035 + pixel, 0.01, abs(g.y - y));
      c += vec3(0.05, 0.28, 0.65) * step(g.y, y) * 0.55 * (g.y + 0.3);
    } else {
      float bar = floor(g.x * 12.0);
      float level = 0.2 + 0.7 * (0.5 + 0.5 * sin(bar * 1.7 + uTime * 0.6 + k * 8.0));
      c += mix(vec3(0.2, 0.68, 1.1), vec3(0.2, 1.1, 0.65), k * 2.0) *
        step(g.y, level) * step(0.2, fract(g.x * 12.0)) * 0.75;
    }
  }
  c += vec3(0.2, 0.55, 1.1) * smoothstep(0.03, 0.015, min(m.x, m.y));
  gl_FragColor = vec4(toneMap(c), 1.0);
}
