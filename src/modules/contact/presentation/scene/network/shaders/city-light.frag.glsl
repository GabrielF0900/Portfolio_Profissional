varying float vOpacity, vIsHome;
uniform float uTime, uBrightness;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float wave = fract(uTime * 0.3);
  float light = exp(-d * d * 60.0) * 1.7 + exp(-d * d * 9.0) * 0.42;
  light += vIsHome * smoothstep(0.07, 0.0, abs(d - wave * 0.9)) * (1.0 - wave) * smoothstep(0.0, 0.1, wave) * 0.9;
  vec3 color = mix(vec3(0.45, 0.78, 1.0), vec3(1.0, 0.66, 0.34), vIsHome);
  gl_FragColor = vec4(color * light * vOpacity * uBrightness * smoothstep(1.0, 0.8, d), 1.0);
}
