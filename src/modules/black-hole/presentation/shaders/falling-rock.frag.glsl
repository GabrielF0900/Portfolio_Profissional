varying vec3 vNormal, vWorld, vLocal;
varying float vHeat, vFade;
uniform float uPresence;
uniform sampler2D uDiskPattern;
void main() {
  if (vFade <= 0.01) discard;
  vec3 n = normalize(vNormal);
  float grain = texture2D(uDiskPattern, vLocal.xy * vec2(0.16, 0.7) + vLocal.z * 0.3).r;
  vec3 toDisk = normalize(vec3(0.0, -0.6, 0.0) - vWorld);
  float lit = max(dot(n, toDisk) * 0.75 + 0.25, 0.0);
  float rim = pow(1.0 - abs(dot(n, normalize(uEye - vWorld))), 3.0);
  vec3 c = mix(vec3(0.2, 0.17, 0.16), vec3(0.42, 0.36, 0.32), grain) * (vec3(1.5, 0.86, 0.46) * lit + vec3(0.1, 0.13, 0.22));
  c += vec3(1.0, 0.5, 0.18) * rim * 0.34;
  /* a rocha esquenta ate brilhar */
  c += mix(vec3(0.95, 0.16, 0.03), vec3(1.0, 0.72, 0.36), vHeat) * vHeat * (0.55 + 1.3 * grain);
  gl_FragColor = vec4(pow(1.0 - exp(-c * 1.7), vec3(0.72)), min(vFade * 1.6, 1.0) * uPresence);
}
