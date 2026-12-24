uniform float uTime;
varying vec2 vStrand;
void main() {
  vStrand = position.xy;
  float a = vStrand.x * 70.0 + vStrand.y * 0.698 - uTime * 0.9 * (mod(vStrand.y, 2.0) * 2.0 - 1.0),
    R =
      (0.0034 + 0.0011 * mod(vStrand.y, 3.0)) *
      (1.0 +
        0.45 * sin(vStrand.x * 46.0 + vStrand.y * 2.1 - uTime * 1.3) +
        0.25 * sin(vStrand.x * 110.0 + uTime * 2.1 + vStrand.y));
  vec3 p =
    sampleCurve(vStrand.x, 0) +
    (sampleCurve(vStrand.x, 1) * cos(a) + sampleCurve(vStrand.x, 2) * sin(a)) * R;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
