uniform float uTime, uDawn, uCityLights, uPortraitGlow;
uniform vec3 uSunDirection, uLampPosition, uBeamDirection, uCameraPosition;
float coastGlow(vec3 d) {
  float a = atan(d.x, -d.z);
  return smoothstep(-1.02, -0.62, a) * smoothstep(0.95, 0.45, a);
}
vec3 skyColor(vec3 d) {
  float y = max(d.y, 0.0);
  vec3 c = mix(vec3(0.02, 0.05, 0.115), vec3(0.0, 0.0, 0.0), smoothstep(0.0, 0.42, y)) * 0.85;
  c += vec3(1.0, 0.5, 0.2) * exp(-y * 16.0) * coastGlow(d) * uCityLights * 0.15;
  float s = max(
    dot(normalize(vec3(d.x, 0.0, d.z)), normalize(vec3(uSunDirection.x, 0.0, uSunDirection.z))),
    0.0
  );
  float w = 0.18 + 0.82 * pow(s, 2.2);
  vec3 a = mix(vec3(1.0, 0.46, 0.17), vec3(0.92, 0.3, 0.34), smoothstep(0.0, 0.13, y));
  a = mix(a, vec3(0.34, 0.22, 0.56), smoothstep(0.08, 0.3, y));
  a = mix(a, vec3(0.05, 0.11, 0.3), smoothstep(0.22, 0.66, y));
  float fa = 0.82 + 0.28 * valueNoise(vec2(d.x * 3.0 + d.z * 2.0, y * 46.0 + uTime * 0.01));
  c = mix(c, a * w * (0.62 + 0.5 * exp(-y * 5.0)) * fa, uDawn * 0.92);
  float al = clamp((uCameraPosition.y - 10.0) / 50.0, 0.0, 1.0) * (1.0 - uDawn);
  c = mix(
    c,
    vec3(0.01, 0.03, 0.085) * (0.25 + 1.5 * exp(-y * 7.0)) +
      vec3(1.0, 0.45, 0.18) * exp(-y * 30.0) * coastGlow(d) * uCityLights * 0.05,
    al
  );
  float so = dot(d, uSunDirection);
  c +=
    uDawn *
    (vec3(1.0, 0.62, 0.28) * pow(max(so, 0.0), 42.0) * 0.75 +
      vec3(1.0, 0.88, 0.66) * pow(max(so, 0.0), 1400.0) * 2.2);
  return c;
}
