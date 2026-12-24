varying vec2 vUv;
/* ruido que se repete em x, para o disco fechar sem emenda */
float hash21(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(vec2 p, float period) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float x0 = mod(i.x, period), x1 = mod(i.x + 1.0, period);
  return mix(
    mix(hash21(vec2(x0, i.y)), hash21(vec2(x1, i.y)), f.x),
    mix(hash21(vec2(x0, i.y + 1.0)), hash21(vec2(x1, i.y + 1.0)), f.x),
    f.y
  );
}
void main() {
  /* fios compridos no sentido do giro e finos no sentido do raio */
  float bend = noise(vUv * vec2(6.0, 5.0), 6.0) - 0.5;
  float y = vUv.y + bend * 0.05;
  float total = 0.0, share = 0.5;
  vec2 cells = vec2(5.0, 11.0);
  for (int i = 0; i < 6; i++) {
    total += share * noise(vec2(vUv.x * cells.x, y * cells.y + float(i) * 19.7), cells.x);
    cells *= vec2(2.0, 1.95);
    share *= 0.56;
  }
  float clumps = noise(vUv * vec2(9.0, 4.0) + 41.0, 9.0);
  float value = smoothstep(0.2, 0.86, total * (0.78 + 0.5 * clumps));
  gl_FragColor = vec4(vec3(value), 1.0);
}
