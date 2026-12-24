vec3 auroraLight(vec3 N, float t) {
  float a = atan(N.x, N.z),
    y = abs(N.y);
  float c =
    0.925 +
    0.018 * sin(a * 3.0 + t * 0.09) +
    0.01 * sin(a * 7.0 - t * 0.17) +
    0.006 * sin(a * 17.0 + t * 0.31);
  float d = y - c;
  float cor = exp(-pow(d / 0.01, 2.0)) + 0.45 * exp(-max(d, 0.0) * 42.0) * step(0.0, d);
  float ra = 0.55 + 0.45 * sin(a * 90.0 + sin(a * 23.0 + t * 0.7) * 3.0 + t * 0.9);
  ra *= 0.35 + 0.65 * smoothstep(-0.4, 0.7, sin(a * 4.0 + t * 0.21 + N.y));
  return mix(vec3(0.08, 1.0, 0.48), vec3(0.55, 0.22, 1.0), smoothstep(0.0, 0.045, d)) * cor * ra;
}
