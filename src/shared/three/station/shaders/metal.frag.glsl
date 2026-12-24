varying vec3 vColor, vNormal, vWorldPosition, vViewNormal, vObjectPosition;
uniform vec3 uCameraPosition;
uniform float uOpacity;
/* o que cerca a estacao: a Terra azul embaixo, o horizonte aceso e o ceu escuro */
vec3 getSurroundings(vec3 direction, vec3 up) {
  float h = dot(direction, up);
  vec3 c = mix(vec3(0.1, 0.34, 0.78), vec3(0.03, 0.035, 0.12), smoothstep(-0.12, 0.1, h));
  c *= 0.75 + 0.5 * smoothstep(-0.9, -0.1, h);
  c += vec3(0.45, 0.78, 1.0) * exp(-abs(h + 0.02) * 11.0) * 0.85;
  return c + vec3(0.34, 0.2, 0.62) * exp(-pow((h - 0.45) * 3.4, 2.0)) * 0.4;
}
void main() {
  vec3 bump = getSurfaceBump(vObjectPosition);
  vec3 N = normalize(vNormal + bump),
    E = normalize(vViewNormal + bump),
    v = normalize(uCameraPosition - vWorldPosition);
  if (E.z < 0.0) {
    E = -E;
    N = -N;
  }
  float lu = max(dot(E, normalize(vec3(-0.45, 0.75, 0.55))), 0.0),
    q = max(dot(E, normalize(vec3(0.8, -0.15, 0.3))), 0.0);
  vec3 c = min(vColor, 1.0);
  c *= 0.93 + 0.14 * texture2D(uNoise, vObjectPosition.xy * 1.1 + vObjectPosition.z * 0.7).a;
  vec3 z =
    c *
    (vec3(0.13, 0.15, 0.23) + vec3(0.8, 0.9, 1.0) * lu * 1.12 + vec3(1.0, 0.52, 0.22) * q * 0.5);
  float rim = pow(1.0 - E.z, 3.0);
  z +=
    getSurroundings(reflect(-v, N), normalize(vWorldPosition)) *
    mix(vec3(1.0), c, 0.55) *
    (0.3 + 0.75 * rim);
  vec3 R = reflect(vec3(0.0, 0.0, -1.0), E);
  z +=
    vec3(0.75, 0.88, 1.0) * pow(max(dot(R, normalize(vec3(-0.45, 0.75, 0.55))), 0.0), 34.0) * 0.8 +
    vec3(0.2, 0.46, 1.0) * rim * 0.6;
  z += max(vColor - 1.0, 0.0);
  z += getSurfaceGlow(vObjectPosition, vColor);
  z = pow(1.0 - exp(-z * 1.5), vec3(0.76));
  /* devolve a cor que o clareamento apaga */
  z = clamp(mix(vec3(dot(z, vec3(0.3, 0.59, 0.11))), z, 1.32), 0.0, 1.0);
  gl_FragColor = vec4(z, smoothstep(0.0, 0.5, uOpacity));
  if (uOpacity < 0.01) discard;
}
