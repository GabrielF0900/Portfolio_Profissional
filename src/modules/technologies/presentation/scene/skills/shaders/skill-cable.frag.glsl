varying float vProgress, vFacing;
uniform float uTime, uPhase, uOpacity, uPulse;
uniform vec3 uColor;
/* feixe de luz do nucleo ate a habilidade */
void main() {
  float s = fract(vProgress * 0.9 - uTime * 0.3 + uPhase);
  float comet = exp(-s * 13.0) * smoothstep(0.0, 0.06, s);
  vec3 c = uColor * (0.24 + 0.6 * vFacing + uPulse * 0.5);
  c += mix(uColor, vec3(1.0), 0.45) * comet * (1.3 + uPulse * 1.6);
  gl_FragColor = vec4(c * uOpacity * smoothstep(0.0, 0.06, vProgress), 1.0);
}
