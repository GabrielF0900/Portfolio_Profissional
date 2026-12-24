/* graos de luz que flutuam devagar pelo corredor */
void moveGrain(vec3 k, inout vec3 p, inout float o) {
  float w = k.x * 6.283;
  p = vec3(
    sin(w * 3.0 + uTime * 0.05) * 2.0,
    0.2 + mod(k.y * 2.8 + uTime * 0.05 * (0.4 + k.x), 2.8),
    6.0 - k.z * 36.0 + sin(uTime * 0.1 + w) * 0.4
  );
  float fade = smoothstep(0.2, 0.5, p.y) * smoothstep(3.0, 2.6, p.y);
  o = (0.2 + 0.6 * pow(0.5 + 0.5 * sin(uTime * 1.2 + k.x * 70.0), 4.0)) * fade;
}
