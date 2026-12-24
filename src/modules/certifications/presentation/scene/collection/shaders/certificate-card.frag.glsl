varying vec2 vUv;
uniform sampler2D uCardMap;
uniform float uTime, uOpacity, uHighlight, uCloseness, uIndex;
void main() {
  vec4 c = texture2D(uCardMap, vUv, -0.7);
  c.rgb +=
    vec3(0.5, 0.7, 1.0) *
    (exp(-pow((vUv.x + vUv.y * 0.4 - mod(uTime * 0.4 + uIndex * 0.37, 4.0) + 0.6) * 7.0, 2.0)) *
      0.35 +
      uHighlight * 0.22);
  c.rgb *= mix(0.86, 1.06, uCloseness);
  gl_FragColor = vec4(
    c.rgb,
    c.a * smoothstep(uIndex * 0.03, 0.35 + uIndex * 0.035, uOpacity) * mix(0.95, 1.0, uCloseness)
  );
}
