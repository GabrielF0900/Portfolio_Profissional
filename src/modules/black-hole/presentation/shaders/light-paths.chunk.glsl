uniform sampler2D uPaths, uDeflection;
uniform vec3 uEye;
float toColumn(float impact) {
  float s = impact < CRITICAL_IMPACT
    ? -sqrt(max(1.0 - impact / CRITICAL_IMPACT, 0.0))
    : sqrt((impact - CRITICAL_IMPACT) / (LARGEST_IMPACT - CRITICAL_IMPACT));
  return (clamp(s * 0.5 + 0.5, 0.0, 1.0) * (PATH_COLUMNS - 1.0) + 0.5) / PATH_COLUMNS;
}
/* horizonte dividido pela distancia, no angulo varrido desde muito longe */
float getProximity(float impact, float sweep) {
  if (impact > LARGEST_IMPACT) return sin(min(sweep, 3.1416)) / impact;
  float row = (clamp(sweep / LARGEST_SWEEP, 0.0, 1.0) * (PATH_ROWS - 1.0) + 0.5) / PATH_ROWS;
  return textureLod(uPaths, vec2(toColumn(impact), row), 0.0).r;
}
float getDeflection(float impact) {
  if (impact > LARGEST_IMPACT)
    return textureLod(uDeflection, vec2(1.0, 0.5), 0.0).r * LARGEST_IMPACT / impact;
  return textureLod(uDeflection, vec2(toColumn(impact), 0.5), 0.0).r;
}
