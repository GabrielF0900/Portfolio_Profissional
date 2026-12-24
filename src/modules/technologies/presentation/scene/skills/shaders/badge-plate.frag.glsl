uniform float uOpacity;
varying vec2 vUv;
void main() {
  float d = length(vUv - 0.5) * 2.0;
  vec3 c = mix(vec3(0.03, 0.085, 0.25), vec3(0.008, 0.022, 0.08), smoothstep(0.0, 1.0, d + 0.4 - vUv.y * 0.8));
  gl_FragColor = vec4(c, uOpacity * 0.92 * smoothstep(1.0, 0.97, d));
}
