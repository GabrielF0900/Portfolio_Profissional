varying vec2 vScreen;
uniform float uTime, uOpacity, uMouth, uFlash, uAspect;
float hash(float p) {
  vec3 q = fract(vec3(p) * vec3(0.1031, 0.103, 0.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
/* fios de vidro em volta da camera, cada um com seus pacotes de dados */
vec3 getThreads(float angle, float depth, float count, float speed, float seed, float width) {
  float c = angle * count, index = mod(floor(c), count), f = fract(c) - 0.5;
  float r = hash(index + seed), w = hash(index * 3.1 + seed + 7.0);
  float thread = exp(-f * f * (26.0 + 60.0 * r)) * smoothstep(0.5, 0.36, abs(f));
  float s = fract(depth * (0.1 + 0.05 * w) + uTime * speed * (0.7 + 0.6 * r) + w * 7.0);
  float packet = exp(-(1.0 - s) * 7.0) * smoothstep(1.0, 1.0 - width, s) * smoothstep(0.0, 0.05, s);
  vec3 color = r < 0.18 ? vec3(1.0, 0.5, 0.16)
    : r < 0.36 ? vec3(0.66, 0.34, 1.0)
    : mix(vec3(0.08, 0.4, 1.0), vec3(0.25, 0.86, 1.0), w);
  return thread * (color * (0.12 + 0.12 * r + packet * 2.1) + vec3(0.6) * packet * packet);
}
void main() {
  vec2 p = vScreen * vec2(uAspect, 1.0);
  /* o fim da fibra passeia de leve, como em uma curva */
  p -= vec2(sin(uTime * 0.55) * 0.26, cos(uTime * 0.43) * 0.17) * exp(-length(p) * 1.7);
  float r = max(length(p), 0.004), depth = 0.62 / r;
  float angle = fract(atan(p.y, p.x) / 6.28318 + 0.5 + depth * 0.035 + uTime * 0.02);
  float width = clamp(fwidth(depth) * 0.3 + 0.02, 0.02, 0.3);

  vec3 c = vec3(0.004, 0.012, 0.04) + vec3(0.01, 0.045, 0.17) * exp(-r * 1.1);
  c += getThreads(angle, depth, 46.0, 0.34, 1.0, width) * smoothstep(0.05, 0.3, r);
  c += getThreads(angle, depth * 0.72, 23.0, 0.52, 31.0, width) * smoothstep(0.1, 0.55, r) * 1.15;
  /* aneis de luz que passam pela camera */
  float ring = fract(depth * 0.55 + uTime * 1.15);
  c += vec3(0.1, 0.36, 0.95) * exp(-pow((ring - 0.5) * 9.0, 2.0)) * 0.2 *
    smoothstep(0.02, 0.2, r) * smoothstep(1.8, 0.2, r);
  c += vec3(0.42, 0.74, 1.0) * exp(-r * r * 34.0) * 0.95 + vec3(1.2) * exp(-r * r * 240.0) +
    vec3(0.16, 0.4, 1.0) * exp(-r * 2.6) * 0.3;

  float isOpen = step(0.002, uMouth);
  float mouth = smoothstep(uMouth, uMouth * 0.62 - 0.001, r) * isOpen;
  c += vec3(0.45, 0.78, 1.0) * exp(-pow((r - uMouth) / (0.05 + uMouth * 0.1), 2.0)) * isOpen *
    1.3 * smoothstep(2.4, 1.2, uMouth);
  c = mix(c, mix(vec3(0.05, 0.17, 0.5), vec3(0.4, 0.68, 0.95), exp(-r * r * 2.2)), uFlash * 0.9);
  c = pow(1.0 - exp(-c * 1.6), vec3(0.85));
  c = clamp(mix(vec3(dot(c, vec3(0.3, 0.59, 0.11))), c, 1.2), 0.0, 1.0);
  gl_FragColor = vec4(c, uOpacity * (1.0 - mouth));
}
