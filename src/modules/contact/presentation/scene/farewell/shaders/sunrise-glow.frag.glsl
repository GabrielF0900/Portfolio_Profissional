varying vec2 vPlace;
uniform float uOpacity;
void main() {
  float d = length(vPlace), horizontal = length(vPlace * vec2(1.0, 2.6));
  vec3 light = vec3(1.0, 0.5, 0.2) * exp(-horizontal * horizontal * 5.0) * 0.34 +
    vec3(0.35, 0.45, 1.0) * exp(-d * d * 7.0) * 0.12;
  gl_FragColor = vec4(light * uOpacity * smoothstep(1.0, 0.6, d), 1.0);
}
