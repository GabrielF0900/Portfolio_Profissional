varying vec2 vUv;
uniform float uTime, uStrength;
void main() {
  float d = length(vUv - 0.5) * 2.0, wave = fract(uTime * 0.55);
  float light = exp(-d * d * 9.0) * 0.8 +
    exp(-pow((d - wave) * 13.0, 2.0)) * (1.0 - wave) * smoothstep(0.0, 0.1, wave) * 0.55;
  gl_FragColor = vec4(vec3(0.22, 0.58, 1.0) * light * smoothstep(1.0, 0.7, d) * min(uStrength * 6.0, 1.0), 1.0);
}
