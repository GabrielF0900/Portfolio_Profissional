varying vec2 vUv;
varying float vFacing;
uniform sampler2D uNoise;
uniform float uTime, uOpacity;
void main() {
  float o = getRouteVisibility(vUv.x);
  float pu = 0.0;
  for (int i = 0; i < 3; i++) {
    float d = fract(vUv.x * 7.0 - uTime * 0.22 + float(i) * 0.333);
    pu += exp(-d * 22.0) * smoothstep(0.0, 0.05, d) * smoothstep(1.0, 0.94, d);
  }
  /* plasma: duas camadas de ruido correm pelo feixe em velocidades diferentes */
  float n1 = texture2D(uNoise, vec2(vUv.x * 16.0 - uTime * 0.34, vUv.y + vUv.x * 3.0)).r,
    n2 = texture2D(uNoise, vec2(vUv.x * 42.0 - uTime * 0.8, vUv.y * 2.0 - uTime * 0.05)).b,
    pl = smoothstep(0.3, 0.8, n1 * 0.62 + n2 * 0.5),
    re = 0.9 + 0.2 * sin(uTime * 1.7 + vUv.x * 30.0);
  float ca = exp(-abs(vUv.x - uLitFraction) * 160.0);
  vec3 c = getTubeColor(pl, pu, ca, n2, vFacing);
  gl_FragColor = vec4(c * o * uOpacity * re, 1.0);
}
