varying vec3 vWorldPosition;
/* terreno do datacenter: gramado, ruas, estacionamento e as linhas de fibra ate a porta */
const vec3 AMBIENT = vec3(0.17, 0.25, 0.46);

float line(float v, float halfWidth, float pixel) {
  return smoothstep(halfWidth + pixel, halfWidth, abs(v));
}
float spot(vec2 z, float k) {
  return exp(-dot(z, z) * k);
}
float drawFiber(vec2 p, float index, float spread, float pixel) {
  float d = abs(p.x - (index * 1.5 - 2.25) * spread);
  float s = fract(p.y * 0.03 + uTime * 0.2 + index * 0.27);
  float start = smoothstep(0.0, 0.05, s);
  float core = exp(-d * d * mix(260.0, 6.0, smoothstep(0.02, 0.3, pixel)));
  return core * (0.24 + 2.2 * exp(-s * 8.0) * start) + exp(-d * d * 3.0) * 0.34 * exp(-s * 6.0) * start;
}
void main() {
  vec2 p = vWorldPosition.xz;
  float pixel = max(fwidth(p.x), fwidth(p.y)), detail = 1.0 - smoothstep(0.15, 1.2, pixel);
  float py = abs(p.y - 1.0), px = abs(p.x);
  vec3 c = vec3(0.045, 0.125, 0.06) * (0.75 + 0.35 * random(floor(p * 7.0)) * detail) * AMBIENT * 2.6;

  float around = max(px - 31.0, max(p.y - 24.0, -52.0 - p.y));
  float street = max(abs(py - 52.0) - 4.0, px - 54.0);
  float sideStreet = max(abs(px - 48.0) - 4.0, py - 56.0);
  float plaza = max(px - 9.0, min(max(16.0 - p.y, p.y - 47.5), max(58.5 - p.y, p.y - 65.0)));
  float parking = max(abs(px - 22.0) - 13.0, max(22.0 - p.y, p.y - 46.0));
  float asphalt = min(min(around, min(street, sideStreet)), parking);
  c = mix(
    c,
    vec3(0.09, 0.1, 0.135) * (0.85 + 0.25 * random(floor(p * 11.0)) * detail) * AMBIENT * 2.0,
    smoothstep(pixel, -pixel, asphalt)
  );
  c = mix(c, vec3(0.55, 0.6, 0.7) * AMBIENT, smoothstep(pixel + 0.12, 0.0, abs(asphalt)) * 0.7);
  c += vec3(0.5, 0.45, 0.32) * 0.55 * detail *
    (line(py - 52.0, 0.08, pixel) * step(0.5, fract(p.x / 5.0)) * step(px, 44.0) +
      line(px - 48.0, 0.08, pixel) * step(0.5, fract(p.y / 5.0)) * step(py, 48.0));
  float row = abs(abs(p.y - 34.0) - 6.0);
  c += vec3(0.5, 0.56, 0.68) * 0.5 * detail * step(parking, -0.3) *
    line(fract(p.x / 2.8) * 2.8 - 1.4, 0.05, pixel) * step(2.0, row) *
    step(abs(abs(p.y - 34.0) - 8.6), 2.8);

  vec2 tile = abs(fract(p / 1.5) - 0.5);
  vec3 paving = vec3(0.2, 0.225, 0.3) * (0.9 + 0.2 * random(floor(p / 1.5))) *
    (1.0 - 0.45 * smoothstep(0.47, 0.49, max(tile.x, tile.y)) * detail) * AMBIENT * 2.2;
  c = mix(c, paving, step(plaza, 0.0));

  float spread = 1.0 + smoothstep(20.0, 60.0, p.y) * 2.6;
  float fibers =
    drawFiber(p, 0.0, spread, pixel) + drawFiber(p, 1.0, spread, pixel) +
    drawFiber(p, 2.0, spread, pixel) + drawFiber(p, 3.0, spread, pixel);
  c += vec3(0.12, 0.52, 1.0) * step(14.0, p.y) * fibers;

  /* postes do estacionamento, da rua lateral e a claridade da entrada */
  c += vec3(1.0, 0.62, 0.28) * spot(vec2(px - 11.5, mod(p.y - 20.0, 11.0) - 5.5), 0.055) * 0.24 *
    step(18.0, p.y);
  c += vec3(1.0, 0.58, 0.26) * spot(vec2(px - 48.0, mod(p.y, 18.0) - 9.0), 0.03) * 0.2;
  c += vec3(0.3, 0.62, 1.0) * exp(-length(vec2(p.x * 0.8, p.y - 15.0)) * 0.2) * 0.55 * step(14.0, p.y);
  /* sombra do predio no chao */
  c *= mix(1.0, 0.45, smoothstep(3.0, 0.0, max(px - 21.0, max(p.y - 14.0, -46.0 - p.y))));
  gl_FragColor = vec4(toneMap(addDuskAir(c, vWorldPosition, uCameraPosition)), 1.0);
}
