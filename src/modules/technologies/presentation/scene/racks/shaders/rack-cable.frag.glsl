varying float vProgress, vFacing;
uniform float uTime, uPhase;
uniform vec3 uColor;
/* cabo revestido, com um pulso de dados que chega ao rack */
void main() {
  float s = fract(vProgress * 0.9 - uTime * 0.3 + uPhase);
  float data = exp(-s * 14.0) * smoothstep(0.0, 0.05, s);
  vec3 c = mix(vec3(0.03, 0.055, 0.12), uColor * 0.16, 0.5) * (0.4 + vFacing);
  c += mix(uColor, vec3(1.0), 0.3) * data * (0.6 + vFacing);
  gl_FragColor = vec4(toneMap(c), 1.0);
}
