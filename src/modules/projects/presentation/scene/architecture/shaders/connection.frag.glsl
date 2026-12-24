varying vec2 vUv;
varying float vFacing;
uniform float uOpacity, uFirstPulse, uSecondPulse;
uniform vec3 uFirstColor, uSecondColor;
/* ponto de luz com um rastro, que se apaga depois de chegar */
float getPulse(float p) {
  float d = p - vUv.x;
  return exp(-d * d * 900.0) * 2.2 + step(0.0, d) * exp(-d * 5.0) * 0.85 * smoothstep(1.5, 1.0, p);
}
void main() {
  vec3 k =
    vec3(0.3, 0.58, 1.0) * 1.35 * getRestingLight(vUv.x) +
    uFirstColor * getPulse(uFirstPulse) +
    uSecondColor * getPulse(uSecondPulse);
  gl_FragColor = vec4(
    k *
      (0.35 + 0.65 * vFacing) *
      uOpacity *
      smoothstep(0.0, 0.04, vUv.x) *
      smoothstep(1.0, 0.96, vUv.x),
    1.0
  );
}
