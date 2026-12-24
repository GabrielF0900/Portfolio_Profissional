varying vec3 vColor, vNormal, vWorldPosition;
void main() {
  vec3 N = normalize(vNormal),
    v = normalize(uCameraPosition - vWorldPosition);
  if (dot(N, v) < 0.0) N = -N;
  float lu = max(dot(N, normalize(vec3(-0.55, 0.62, 0.56))), 0.0);
  vec3 c = vColor * (vec3(0.055, 0.085, 0.16) + vec3(0.16, 0.23, 0.36) * lu);
  vec3 l = uLampPosition - vWorldPosition;
  float d = length(l);
  c +=
    vColor *
      vec3(1.0, 0.7, 0.38) *
      uCityLights *
      (max(dot(N, l / d), 0.0) * 2.2 / (1.0 + d * d * 0.18) +
        exp(-abs(vWorldPosition.y - 1.25) * 1.25) *
          0.42 *
          smoothstep(12.0, 4.5, length(vWorldPosition.xz - uLampPosition.xz))) +
    vColor * vColor * step(1.5, vColor.r) * uCityLights * 0.6;
  c +=
    vColor *
    uDawn *
    (vec3(1.0, 0.55, 0.28) * max(dot(N, uSunDirection), 0.0) * 1.1 + vec3(0.22, 0.2, 0.3));
  c += vec3(0.1, 0.22, 0.46) * pow(1.0 - max(dot(N, v), 0.0), 3.0) * 0.35;
  gl_FragColor = vec4(toneMap(c), 1.0);
}
