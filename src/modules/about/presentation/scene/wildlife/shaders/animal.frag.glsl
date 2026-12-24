varying vec3 vColor, vNormal, vWorldPosition;
void main() {
  vec3 N = normalize(vNormal),
    v = normalize(uCameraPosition - vWorldPosition);
  if (dot(N, v) < 0.0) N = -N;
  vec3 R = reflect(-v, N);
  float fr = 0.05 + 0.95 * pow(1.0 - max(dot(N, v), 0.0), 4.0);
  vec3 c =
    vColor *
    (vec3(0.05, 0.08, 0.15) +
      vec3(0.14, 0.2, 0.32) * max(dot(N, normalize(vec3(-0.55, 0.62, 0.56))), 0.0));
  c +=
    vColor *
    uDawn *
    (vec3(1.0, 0.58, 0.3) * max(dot(N, uSunDirection), 0.0) * 1.2 +
      vec3(0.36, 0.28, 0.36) * (0.6 + 0.4 * N.y));
  c +=
    vColor *
      vec3(1.0, 0.7, 0.38) *
      uCityLights *
      (1.0 - uDawn) *
      0.9 *
      max(dot(N, normalize(uLampPosition - vWorldPosition)), 0.0) +
    (1.0 - uDawn) *
      (vColor * vec3(0.3, 0.42, 0.62) * max(N.y, 0.0) +
        vec3(0.16, 0.26, 0.42) * pow(1.0 - max(dot(N, v), 0.0), 2.5));
  R.y = abs(R.y);
  c +=
    skyColor(R) * fr * 0.75 +
    uDawn * vec3(1.0, 0.74, 0.46) * pow(max(dot(R, uSunDirection), 0.0), 40.0) * 0.7 +
    vec3(0.5, 0.62, 0.8) * pow(max(dot(R, normalize(vec3(-0.5, 0.7, 0.5))), 0.0), 30.0) * 0.22;
  gl_FragColor = vec4(toneMap(c), 1.0);
}
