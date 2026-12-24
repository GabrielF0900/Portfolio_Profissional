/*
 * Frente de um armario de servidores: unidades empilhadas, com grades, discos, portas e
 * luzes que piscam. Os detalhes somem aos poucos com a distancia, para nao cintilar.
 */
vec3 drawServers(vec2 p, float rawSeed, float units, float width) {
  /* arredondada, a semente chega igual a todos os pontos e as luzes nao ficam salpicadas */
  float seed = floor(rawSeed * 64.0 + 0.5) / 64.0;
  float y = p.y * units, row = floor(y), fy = fract(y);
  float kind = random(vec2(row, seed));
  float x = p.x * width;
  vec2 pixel = vec2(fwidth(x), fwidth(y));
  float sharpness = 1.0 - smoothstep(0.1, 0.55, pixel.y);

  vec3 c = vec3(0.02, 0.032, 0.064) * (0.8 + 0.7 * random(vec2(row * 3.0, seed + 1.0)));
  float bevel =
    smoothstep(0.0, 0.05 + pixel.y, fy) *
    smoothstep(1.0, 0.95 - pixel.y, fy) *
    smoothstep(0.0, 0.025, p.x) *
    smoothstep(1.0, 0.975, p.x);
  c *= mix(1.0, 0.3 + 0.7 * bevel, sharpness);
  c += vec3(0.03, 0.055, 0.1) * smoothstep(0.1, 0.0, abs(fy - 0.93)) * sharpness;

  if (kind < 0.42) {
    float bay = fract(x * 9.0), center = (floor(x * 9.0) + 0.5) / (9.0 * width);
    float disk =
      smoothstep(0.1, 0.22, bay) * smoothstep(1.0, 0.88, bay) *
      smoothstep(0.16, 0.28, fy) * smoothstep(0.88, 0.74, fy);
    c += vec3(0.036, 0.056, 0.1) * disk * sharpness * step(0.1, center) * step(center, 0.78);
  } else if (kind < 0.75) {
    float hole = length(fract(vec2(x * 26.0, y * 3.0)) - 0.5);
    float center = (floor(x * 26.0) + 0.5) / (26.0 * width);
    c -= vec3(0.012, 0.018, 0.03) * smoothstep(0.4, 0.26, hole) * sharpness *
      step(0.1, center) * step(center, 0.78);
  } else {
    float port = fract(x * 16.0);
    c += vec3(0.0, 0.05, 0.085) *
      smoothstep(0.2, 0.3, port) * smoothstep(0.9, 0.8, port) *
      smoothstep(0.3, 0.36, fy) * smoothstep(0.7, 0.64, fy) * sharpness;
  }

  vec2 lamp = vec2(x * 22.0, fy * 3.0), cell = floor(lamp);
  float middle = step(1.0, cell.y) * step(cell.y, 1.0);
  float center = (cell.x + 0.5) / (22.0 * width);
  float k = random(vec2(cell.x + row * 7.0, seed + cell.y));
  float isLit = step(0.68, k) * step(0.82, center) * step(center, 0.95) * middle;
  isLit += step(0.84, k) * step(0.75, kind) * step(0.12, center) * step(center, 0.75) * middle;
  float blink = 0.3 + 0.7 * step(0.35, random(vec2(floor(uTime * (1.5 + 5.0 * k)), k * 91.0)));
  float d = length(fract(lamp) - 0.5);
  float dot_ = smoothstep(0.3, 0.14, d) * 1.5 + exp(-d * d * 16.0) * 0.45;
  float distant = smoothstep(0.2, 0.9, max(pixel.y * 3.0, pixel.x * 22.0));
  vec3 color =
    k > 0.955 ? vec3(1.0, 0.45, 0.14) : k > 0.85 ? vec3(0.2, 1.0, 0.55) : vec3(0.2, 0.62, 1.0);
  return c + color * isLit * blink * mix(dot_, 0.13, distant);
}
