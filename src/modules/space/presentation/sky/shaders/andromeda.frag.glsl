varying vec2 vUv;
uniform sampler2D uAndromedaMap;
uniform float uIntensity;
void main() {
  vec3 c = texture2D(uAndromedaMap, vUv).rgb;
  gl_FragColor = vec4(pow(c, vec3(1.22)) * 0.95 * uIntensity, 1.0);
}
