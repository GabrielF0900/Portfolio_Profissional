uniform float uTime;
vec3 drawScreen(vec3 k, vec2 P) {
  float c = fract(uTime / 9.0),
    e1 = smoothstep(0.04, 0.1, c),
    e2 = smoothstep(0.46, 0.52, c),
    fi = 1.0 - smoothstep(0.95, 1.0, c),
    l1 = smoothstep(0.14, 0.36, c),
    l2 = smoothstep(0.62, 0.84, c);
  e1 *= fi;
  e2 *= fi;
  float y1 = 280.0 + (1.0 - e1) * 26.0,
    y2 = 356.0 + (1.0 - e2) * 26.0;
  k = mix(
    k,
    vec3(0.3, 0.47, 0.86),
    e1 * fill(roundedBox(P, vec2(215.0, y1), vec2(165.0, 27.0), 25.0))
  );
  k = mix(
    k,
    vec3(1.0, 0.7, 0.42),
    e2 * fill(roundedBox(P, vec2(430.0, y2), vec2(158.0, 27.0), 25.0))
  );
  for (int i = 0; i < 3; i++) {
    float s = float(i);
    vec2 b = vec2(80.0 + s * 24.0, y1 - 5.0 * max(0.0, sin(uTime * 6.0 - s * 0.9))),
      b2 = vec2(300.0 + s * 24.0, y2 - 5.0 * max(0.0, sin(uTime * 6.0 - s * 0.9)));
    k = mix(k, vec3(1.0), e1 * (1.0 - smoothstep(0.12, 0.15, c)) * fill(length(P - b) - 6.5));
    k = mix(
      k,
      vec3(0.25, 0.12, 0.03),
      e2 * (1.0 - smoothstep(0.6, 0.63, c)) * fill(length(P - b2) - 6.5)
    );
  }
  k = mix(
    k,
    vec3(1.0),
    e1 *
      step(0.14, c) *
      fill(roundedBox(P, vec2(74.0 + l1 * 125.0, y1), vec2(max(l1 * 125.0, 1.0), 6.0), 6.0))
  );
  k = mix(
    k,
    vec3(0.28, 0.14, 0.04),
    e2 *
      step(0.62, c) *
      fill(roundedBox(P, vec2(292.0 + l2 * 120.0, y2), vec2(max(l2 * 120.0, 1.0), 6.0), 6.0))
  );
  return k;
}
