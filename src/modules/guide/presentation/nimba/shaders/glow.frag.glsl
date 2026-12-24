varying vec2 vUv;
uniform vec3 uColor;
uniform float uOpacity;
void main() {
  float d = length(vUv) * 2.0;
  float g = exp(-d * d * 9.0) * 0.5 + exp(-d * d * 90.0) * 1.1;
  gl_FragColor = vec4(
    mix(uColor, vec3(1.0), exp(-d * d * 120.0)) * g * uOpacity * smoothstep(1.0, 0.6, d),
    1.0
  );
}
