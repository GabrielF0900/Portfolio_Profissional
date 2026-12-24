varying vec3 vColor, vNormal, vWorldPosition, vViewNormal, vObjectPosition;
uniform vec3 uCameraPosition;
uniform float uOpacity;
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
    (vec3(0.05, 0.08, 0.16) + vec3(0.62, 0.76, 1.0) * lu * 0.95 + vec3(1.0, 0.56, 0.26) * q * 0.42);
  vec3 R = reflect(vec3(0.0, 0.0, -1.0), E);
  z +=
    vec3(0.75, 0.88, 1.0) * pow(max(dot(R, normalize(vec3(-0.45, 0.75, 0.55))), 0.0), 26.0) * 0.55 +
    vec3(0.18, 0.4, 0.95) * pow(1.0 - E.z, 3.0) * 0.55;
  z += max(vColor - 1.0, 0.0);
  z += getSurfaceGlow(vObjectPosition, vColor);
  gl_FragColor = vec4(pow(1.0 - exp(-z * 1.5), vec3(0.72)), smoothstep(0.0, 0.5, uOpacity));
  if (uOpacity < 0.01) discard;
}
