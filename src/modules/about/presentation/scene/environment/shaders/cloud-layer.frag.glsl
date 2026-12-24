varying vec2 vCorner, vPuffUv;
varying float vOpacity, vBrightness;
uniform sampler2D uPuffMap;
uniform float uOpacity, uDawn, uCityLights;
void main() {
  vec4 x = texture2D(uPuffMap, vPuffUv);
  float l = clamp(0.42 + vCorner.y * 0.7 - vCorner.x * 0.25 + (x.r - 0.5) * 1.1, 0.0, 1.0);
  vec3 c = mix(vec3(0.03, 0.05, 0.115), vec3(0.5, 0.62, 0.88), l * l);
  c += vec3(0.55, 0.3, 0.13) * (1.0 - l) * 0.16 * uCityLights;
  c = mix(c, mix(vec3(0.3, 0.16, 0.3), vec3(1.0, 0.72, 0.52), l), uDawn * 0.85);
  gl_FragColor = vec4(c, x.a * vOpacity * uOpacity * (0.72 + 0.25 * vBrightness));
}
