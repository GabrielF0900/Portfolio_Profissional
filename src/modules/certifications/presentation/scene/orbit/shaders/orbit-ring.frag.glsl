varying vec2 vUv;
varying float vFacing, vScreenX;
uniform sampler2D uNoise;
uniform float uTime, uOpacity, uTextClearance;
void main() {
  float s = fract(vUv.x * 7.0 - uTime * 0.05),
    n = texture2D(uNoise, vec2(vUv.x * 30.0 - uTime * 0.2, vUv.y)).r;
  vec3 c = getRingColor(s, n, vFacing);
  gl_FragColor = vec4(
    c * uOpacity * mix(1.0, 0.1 + 0.9 * smoothstep(-0.22, 0.12, vScreenX), uTextClearance),
    1.0
  );
}
