varying vec2 vUv;
varying float vShade;
uniform sampler2D uPage;
uniform float uOpacity, uTime, uIndex;
void main() {
  /* papel com a luz do amanhecer: morna embaixo, onde o Sol bate, e fria em cima */
  vec3 c = texture2D(uPage, vUv, -1.0).rgb;
  c = pow(c, vec3(1.12));
  c *= mix(vec3(1.0, 0.95, 0.88), vec3(0.97, 0.97, 1.0), vUv.y) * (0.99 + vShade * 0.7);
  if (!gl_FrontFacing) c = vec3(0.86, 0.8, 0.78);
  vec2 e = min(vUv, 1.0 - vUv) * vec2(1.0, 1.29);
  float edge = min(e.x, e.y),
    s = fract(atan(vUv.y - 0.5, vUv.x - 0.5) / 6.28318 - uTime * 0.1 + uIndex * 0.5);
  c = mix(c, vec3(1.0, 0.7, 0.38), smoothstep(0.012, 0.004, edge) * 0.85);
  c += vec3(1.0, 0.78, 0.5) * exp(-edge * 60.0) * exp(-s * 5.0) * smoothstep(0.0, 0.06, s) * 0.8;
  /* reflexo que passa pela folha */
  float g = vUv.x * 0.6 + vUv.y - mod(uTime * 0.34 + uIndex * 1.4, 3.6) + 0.8;
  c += vec3(1.0, 0.84, 0.6) * exp(-g * g * 40.0) * 0.2;
  gl_FragColor = vec4(c, uOpacity);
}
