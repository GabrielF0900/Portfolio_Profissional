uniform vec4 uOrbit;
uniform float uSeconds, uSize;
uniform mat3 uSpin;
varying vec3 vNormal, vWorld, vLocal;
varying float vHeat, vFade;
void main() {
  float share = getFallShare(uSeconds);
  float pull = 0.8 + 4.6 * share * share * share;
  float narrow = mix(1.0, 0.24, smoothstep(0.35, 0.9, share));
  vec3 local = uSpin * position * uSize;
  float seconds = uSeconds - local.z * pull;
  vec3 p = getInfallPoint(uOrbit, seconds, local.x * narrow, local.y * narrow);
  /* eixos do movimento, para a luz acompanhar a rocha deformada */
  vec3 ahead = normalize(getInfallPoint(uOrbit, uSeconds + 0.05, 0.0, 0.0) - getInfallPoint(uOrbit, uSeconds, 0.0, 0.0));
  vec3 radial = normalize(vec3(p.x, 0.0, p.z) + 1e-4);
  vec3 turned = uSpin * normal;
  vNormal = normalize(radial * turned.x + vec3(0.0, 1.0, 0.0) * turned.y - ahead * turned.z);
  vWorld = p;
  vLocal = position;
  float r = length(p);
  vHeat = smoothstep(7.5, 1.8, r);
  vFade = getRedshift(r) * smoothstep(0.0, 0.08, share) * step(seconds, uCaptureSeconds * 0.99);
  gl_Position = projectionMatrix * viewMatrix * vec4(getApparentPosition(p), 1.0);
}
