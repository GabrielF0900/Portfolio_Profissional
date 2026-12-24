uniform float uTime, uBeat;
varying vec3 vViewNormal, vObjectPosition;
void main() {
  vObjectPosition = position;
  vViewNormal = normalize(normalMatrix * normal);
  vec3 d = normalize(position);
  float swell =
    sin(d.y * 7.0 + uTime * 1.7 + sin(d.x * 5.0 - uTime * 1.1) * 1.6) * 0.5 +
    sin(d.z * 9.0 - uTime * 1.3 + d.x * 6.0) * 0.5;
  vec3 p = position * (1.0 + swell * 0.05 + uBeat * 0.085);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
