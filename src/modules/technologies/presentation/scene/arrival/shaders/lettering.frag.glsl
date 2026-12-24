varying vec2 vUv;
uniform sampler2D uMap;
uniform vec3 uColor;
void main() {
  float letter = texture2D(uMap, vUv, -0.8).r, halo = texture2D(uMap, vUv, 3.5).r;
  gl_FragColor = vec4(mix(uColor * vec3(0.55, 0.8, 1.0), uColor, letter), max(letter, halo * 0.4));
}
