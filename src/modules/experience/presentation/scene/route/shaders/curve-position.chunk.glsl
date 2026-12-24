uniform sampler2D uCurve;
vec3 sampleCurve(float t, int l) {
  float x = clamp(t, 0.0, 1.0) * CURVE_LAST_SAMPLE;
  int i = int(min(floor(x), CURVE_LAST_SAMPLE - 1.0));
  return mix(
    texelFetch(uCurve, ivec2(i, l), 0).xyz,
    texelFetch(uCurve, ivec2(i + 1, l), 0).xyz,
    x - float(i)
  );
}
