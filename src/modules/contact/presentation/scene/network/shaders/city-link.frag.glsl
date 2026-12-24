/* vLink: ponto ao longo da linha, numero da linha e se ela sai de outra cidade */
varying vec3 vLink;
varying float vFacing;
uniform float uTime, uProgress, uBrightness;
void main() {
  float phase = fract(vLink.y * 0.37);
  float end = smoothstep(0.0, 0.35, uProgress * 1.9 - vLink.z * 0.75 - phase * 0.25);
  if (vLink.x > end) discard;
  float s = fract(vLink.x - uTime * (0.1 + 0.03 * fract(vLink.y * 0.61)) + phase);
  float packet = exp(-pow((s - 0.82) * 16.0, 2.0)) + 0.5 * exp(-(0.82 - s) * 9.0) * step(s, 0.82);
  packet *= smoothstep(0.0, 0.06, s);
  /* ponta acesa enquanto a linha cresce */
  float tip = exp(-(end - vLink.x) * 26.0) * (1.0 - smoothstep(0.9, 1.0, end));
  vec3 color = mix(vec3(1.0, 0.62, 0.28), vec3(0.2, 0.56, 1.0), smoothstep(0.0, 0.42, vLink.x + vLink.z));
  float core = pow(vFacing, 5.0), halo = pow(vFacing, 1.6);
  vec3 light = color * (halo * 0.3 + core * 0.5) +
    mix(color, vec3(1.0), 0.6) * (core * 1.1 + halo * 0.3) * (packet + tip);
  gl_FragColor = vec4(light * smoothstep(0.0, 0.2, uProgress) * uBrightness, 1.0);
}
