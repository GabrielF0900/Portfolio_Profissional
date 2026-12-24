varying vec2 vUv;
varying vec3 vNormal, vWorldPosition;
uniform float uTime, uPhase;
uniform vec3 uColor;
void main() {
  float s = fract(vUv.x * 5.0 - uTime * 0.22 + uPhase);
  float comet = exp(-(1.0 - s) * 20.0) * smoothstep(1.0, 0.985, s);
  float nearCore = smoothstep(-33.0, -36.0, vWorldPosition.z);
  vec3 c = uColor * (0.14 + 0.5 * nearCore) + mix(uColor, vec3(1.0), 0.35) * comet * 1.9;
  gl_FragColor = vec4(toneMap(c), 1.0);
}
