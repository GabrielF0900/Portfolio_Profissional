varying vec3 vWorldPosition;
uniform float uPulseRadius;
/* quadras de 48 m, com avenidas iluminadas e carros em movimento */
const vec3 AMBIENT = vec3(0.17, 0.25, 0.46);
const vec3 HEADLIGHT = vec3(1.0, 0.92, 0.78), TAILLIGHT = vec3(1.0, 0.08, 0.05);

float spot(vec2 z, float k) {
  return exp(-dot(z, z) * k);
}
/* calcada clara, gramado com copas de arvore e postes baixos. b: distancia ate o meio da rua */
vec3 getBlock(vec2 p, vec2 b, float pixel) {
  float edge = min(b.x, b.y), detail = 1.0 - smoothstep(0.6, 3.0, pixel);
  float tone = random(floor((p - vec2(0.0, 81.0)) / 48.0));
  vec3 paved = vec3(0.1, 0.105, 0.14), grass = vec3(0.035, 0.12, 0.05);
  vec3 c = mix(grass, vec3(0.055, 0.06, 0.085), step(0.55, tone));
  vec2 plot = p / 4.4, cell = floor(plot);
  vec2 middle = vec2(random(cell), random(cell + 7.0)) * 0.36 + 0.32;
  float crown = smoothstep(0.34, 0.2, length(fract(plot) - middle)) * step(0.45, random(cell + 3.0));
  c = mix(c, vec3(0.05, 0.2, 0.07), crown * detail * step(tone, 0.55));
  float path = smoothstep(1.3 + pixel, 1.3, abs(24.0 - b.x)) + smoothstep(1.3 + pixel, 1.3, abs(24.0 - b.y));
  c = mix(c, paved, clamp(path, 0.0, 1.0));
  c = mix(paved * 1.25, c, smoothstep(7.4, 7.4 + pixel, edge));
  float lamps = exp(-pow(length(mod(p - vec2(0.0, 81.0), 12.0) - 6.0) / 2.2, 2.0));
  return c * AMBIENT * 2.2 + vec3(1.0, 0.56, 0.2) * (0.05 * exp(-(edge - 5.2) * 0.3) + 0.07 * lamps * detail);
}
/* devolve o sentido, se ha carro e o brilho dele */
vec3 getCar(float along, float across, float lane) {
  float direction = sign(across);
  float u = along * direction / 26.0 + uTime * (0.32 + 0.1 * random(vec2(lane, direction)));
  float position = (fract(u) - 0.5) * 26.0;
  float d = length(vec2((abs(across) - 2.4) / 1.1, position / 1.9));
  return vec3(direction, step(0.4, random(vec2(floor(u), lane * 3.0 + direction))), exp(-d * d));
}
void main() {
  vec2 p = vWorldPosition.xz, q = vec2(p.x, p.y - 81.0);
  float pixel = max(fwidth(p.x), fwidth(p.y));
  vec2 b = 24.0 - abs(fract(q / 48.0) - 0.5) * 48.0;
  float northSouth = smoothstep(5.2 + pixel, 5.2, b.x);
  float eastWest = smoothstep(5.2 + pixel, 5.2, b.y);
  float road = max(northSouth, eastWest);
  vec3 block = getBlock(p, b, pixel);
  vec3 c = mix(block, vec3(0.04, 0.043, 0.055) * AMBIENT * 2.0 + vec3(1.0, 0.5, 0.18) * 0.085, road);

  float lamps =
    northSouth * spot(vec2(b.x - 4.0, mod(p.y, 16.0) - 8.0), 0.05) +
    eastWest * spot(vec2(b.y - 4.0, mod(p.x, 16.0) - 8.0), 0.05);
  c += vec3(1.0, 0.52, 0.18) * mix(0.32, lamps * 1.1, 1.0 - smoothstep(1.0, 6.0, pixel)) * road;

  vec2 a = (fract(q / 48.0 + 0.5) - 0.5) * 48.0, street = floor(q / 48.0 + 0.5);
  float glow = 1.7 + pixel * 0.55;
  vec3 car = getCar(p.y, a.x, street.x);
  c += northSouth * (1.0 - eastWest) * car.y * car.z * glow *
    mix(TAILLIGHT, HEADLIGHT, step(0.0, car.x));
  car = getCar(p.x, a.y, street.y);
  c += eastWest * (1.0 - northSouth) * car.y * car.z * glow *
    mix(HEADLIGHT, TAILLIGHT, step(0.0, car.x));
  /* os dados saem do datacenter e correm pelas ruas */
  float front = (length(p - vec2(0.0, -16.0)) - uPulseRadius) / (16.0 + max(uPulseRadius, 0.0) * 0.1);
  float pulse = road * step(0.0, uPulseRadius) * exp(-uPulseRadius * 0.0018) *
    (front > 0.0 ? exp(-front * front * 6.0) : exp(front * 0.9));
  c = mix(c, vec3(0.1, 0.62, 1.5), min(pulse * 1.1, 1.0));
  gl_FragColor = vec4(toneMap(addDuskAir(c, vWorldPosition, uCameraPosition)), 1.0);
}
