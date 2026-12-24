attribute vec4 aScatter;
uniform vec4 uOrbit;
uniform float uSeconds, uPointScale, uStarSize, uPresence;
varying float vLight, vHeat;
void main() {
  float share = getFallShare(uSeconds);
  /* a mare gravitacional puxa mais a parte de baixo: a estrela vira um fio */
  float pull = 0.55 + 7.5 * share * share * share;
  float seconds = uSeconds + aScatter.x * uStarSize * pull;
  float narrow = mix(1.0, 0.34, smoothstep(0.1, 0.8, share));
  vec3 p = getInfallPoint(uOrbit, seconds, aScatter.y * uStarSize * narrow, aScatter.z * uStarSize * narrow);
  float r = length(p);
  vec4 view = viewMatrix * vec4(getApparentPosition(p), 1.0);
  gl_Position = projectionMatrix * view;
  vHeat = smoothstep(11.0, 2.4, r);
  float isFalling = step(seconds, uCaptureSeconds * 0.995);
  float core = exp(-dot(aScatter.xyz, aScatter.xyz) * 0.9);
  vLight = getRedshift(r) * isFalling * uPresence * mix(0.35 + core, 0.75, smoothstep(0.2, 0.7, share));
  gl_PointSize = clamp(uPointScale * (0.5 + aScatter.w) / -view.z, 1.0, 26.0);
}
