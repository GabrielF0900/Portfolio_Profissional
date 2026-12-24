varying vec2 vUv;
uniform sampler2D uCardMap;
uniform float uTime, uFormation, uCardIndex;
void main() {
  vec4 c = texture2D(uCardMap, vUv, -0.8);
  float q = fract(uTime * 0.16 - uCardIndex / 3.0) * 3.2 - 1.0;
  float g = exp(-max(q, 0.0) * 2.4) * step(0.0, q);
  gl_FragColor = vec4(
    c.rgb + vec3(1.0, 0.7, 0.4) * g * 0.16 * (0.4 + vUv.y),
    c.a * smoothstep(0.45 + uCardIndex * 0.1, 0.75 + uCardIndex * 0.1, uFormation)
  );
}
