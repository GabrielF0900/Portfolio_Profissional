uniform float uTime;
vec3 drawScreen(vec3 k, vec2 P) {
  float c = fract(uTime / 11.0),
    pr = smoothstep(0.04, 0.62, c) * (1.0 - smoothstep(0.95, 1.0, c));
  k = mix(
    k,
    vec3(0.22, 0.36, 0.7),
    fill(roundedBox(P, vec2(320.0, 276.0), vec2(268.0, 14.0), 14.0))
  );
  float w = 52.0 + 500.0 * pr;
  vec3 la =
    vec3(1.0, 0.7, 0.42) + vec3(0.35) * exp(-pow((P.x - mod(uTime * 170.0, 760.0)) / 46.0, 2.0));
  k = mix(
    k,
    la,
    fill(roundedBox(P, vec2(52.0 + w * 0.5 - 14.0, 276.0), vec2(max(w * 0.5, 14.0), 14.0), 14.0))
  );
  for (int i = 0; i < 4; i++) {
    float x = 80.0 + float(i) * 160.0,
      e = smoothstep(float(i) * 0.25 + 0.16, float(i) * 0.25 + 0.25, pr),
      y = 345.0;
    float R = 22.0 + 7.0 * exp(-pow((pr - float(i) * 0.25 - 0.22) * 16.0, 2.0));
    k = mix(
      k,
      mix(vec3(0.24, 0.38, 0.72), vec3(0.34, 0.93, 0.7), e),
      fill(length(P - vec2(x, y)) - R)
    );
    k = mix(
      k,
      vec3(0.02, 0.14, 0.11),
      e *
        fill(
          min(
            segment(P, vec2(x - 9.0, y + 1.0), vec2(x - 2.0, y + 8.0)),
            segment(P, vec2(x - 2.0, y + 8.0), vec2(x + 10.0, y - 8.0))
          ) -
            3.4
        )
    );
  }
  return k;
}
