varying vec3 vWorldPosition;
/* atras do vidro, a 3 metros, aparecem as fileiras de servidores */
void main() {
  vec3 d = normalize(vWorldPosition - uCameraPosition);
  vec3 q = vWorldPosition + d * 3.2 / max(-d.z, 0.08);
  float pixel = max(fwidth(q.x), fwidth(q.y));
  vec3 c = vec3(0.024, 0.055, 0.14) + vec3(0.1, 0.27, 0.62) * exp(-abs(q.y - 4.9) * 2.4);
  float cabinet = fract(q.x / 1.1);
  if (q.y > 0.2 && q.y < 4.4) {
    float body = smoothstep(0.03, 0.06, cabinet) * smoothstep(0.97, 0.94, cabinet);
    c += body * vec3(0.02, 0.036, 0.085);
    vec2 g = vec2(q.x * 9.0, q.y * 7.0), cell = floor(g);
    float k = random(cell);
    float blink = 0.35 + 0.65 * step(0.4, random(vec2(floor(uTime * (1.0 + 4.0 * k)), k * 77.0)));
    vec3 rare = k > 0.94 ? vec3(1.0, 0.45, 0.14) : vec3(0.2, 1.0, 0.6);
    vec3 color = mix(vec3(0.16, 0.6, 1.0), rare, step(0.86, k));
    float light = mix(
      smoothstep(0.5, 0.15, length(fract(g) - 0.5)) * 1.4,
      0.26,
      smoothstep(0.05, 0.16, pixel)
    );
    c += color * step(0.62, k) * body * blink * light;
  }
  c += vec3(0.5, 0.78, 1.0) * exp(-abs(fract(q.x / 5.0) - 0.5) * 30.0) * exp(-abs(q.y - 4.7) * 9.0);
  c += getSky(reflect(d, vec3(0.0, 0.0, 1.0))) * 0.24;
  gl_FragColor = vec4(toneMap(addDuskAir(c, vWorldPosition, uCameraPosition)), 1.0);
}
