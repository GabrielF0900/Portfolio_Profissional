/* dados em espiral, puxados para o nucleo */
void moveGrain(vec3 k, inout vec3 p, inout float o) {
  float f = fract(k.z * 7.3 + uTime * (0.055 + 0.05 * k.x));
  float radius = mix(1.05, 0.4, f * f);
  float angle = k.x * 6.283 + uTime * (0.35 + 0.3 * k.y) + f * 5.0;
  float inclination = (k.y - 0.5) * 1.5;
  vec3 q = radius * vec3(
    cos(angle),
    sin(angle) * sin(inclination),
    sin(angle) * cos(inclination)
  );
  float c = cos(0.45), s = sin(0.45);
  p = vec3(q.x * c - q.y * s, q.x * s + q.y * c, q.z);
  o = smoothstep(0.0, 0.15, f) * smoothstep(1.0, 0.86, f) * (0.4 + 0.6 * k.x);
}
