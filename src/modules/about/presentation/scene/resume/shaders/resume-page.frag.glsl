varying vec2 vUv;
varying float vShade;
uniform sampler2D uPage;
uniform float uOpacity;
void main() {
  vec3 c = texture2D(uPage, vUv).rgb * vec3(0.98, 0.945, 0.915) * (0.93 + vShade);
  vec2 e = min(vUv, 1.0 - vUv);
  float b = smoothstep(0.012, 0.0, min(e.x, e.y));
  gl_FragColor = vec4(mix(c, vec3(1.0, 0.72, 0.42), b * 0.8), uOpacity);
}
