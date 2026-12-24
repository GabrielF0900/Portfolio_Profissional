varying vec3 vColor, vNormal, vWorldPosition, vViewNormal;
uniform float uOpacity;
/* o corredor refletido: teto com duas linhas de luz, paredes azuis e chao escuro */
vec3 getRoom(vec3 r) {
  vec3 c = mix(vec3(0.02, 0.05, 0.13), vec3(0.09, 0.2, 0.46), smoothstep(-0.35, 0.3, r.y));
  c += vec3(0.85, 0.94, 1.0) * smoothstep(0.075, 0.03, abs(abs(r.x) - 0.24)) *
    smoothstep(0.35, 0.65, r.y) * 1.5;
  return c + vec3(0.12, 0.42, 1.0) * exp(-abs(r.y - 0.12) * 9.0) * 0.5;
}
void main() {
  vec3 N = normalize(vNormal), E = normalize(vViewNormal);
  vec3 v = normalize(uCameraPosition - vWorldPosition);
  if (E.z < 0.0) {
    E = -E;
    N = -N;
  }
  float key = max(dot(E, normalize(vec3(-0.45, 0.75, 0.55))), 0.0);
  float fill = max(dot(E, normalize(vec3(0.8, -0.15, 0.45))), 0.0);
  vec3 c = min(vColor, 1.0);
  vec3 z = c * (vec3(0.2, 0.23, 0.32) + vec3(0.95, 1.0, 1.08) * key + vec3(1.0, 0.6, 0.34) * fill * 0.4);
  float rim = pow(1.0 - max(dot(N, v), 0.0), 3.0);
  z += getRoom(reflect(-v, N)) * mix(vec3(1.0), c, 0.5) * (0.22 + 0.8 * rim);
  vec3 R = reflect(vec3(0.0, 0.0, -1.0), E);
  z += vec3(0.85, 0.93, 1.0) *
    pow(max(dot(R, normalize(vec3(-0.45, 0.75, 0.55))), 0.0), 40.0) * 0.75;
  z += max(vColor - 1.0, 0.0);
  gl_FragColor = vec4(
    toneMap(addAir(z, distance(vWorldPosition, uCameraPosition))),
    smoothstep(0.0, 0.5, uOpacity)
  );
  if (uOpacity < 0.01) discard;
}
