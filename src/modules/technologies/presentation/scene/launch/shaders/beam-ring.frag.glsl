varying float vFacing;
uniform vec3 uColor;
uniform float uOpacity;
void main() {
  float light = pow(vFacing, 1.5) * 0.7 + pow(vFacing, 6.0) * 0.9;
  gl_FragColor = vec4(mix(uColor, vec3(1.0), pow(vFacing, 8.0) * 0.6) * light * uOpacity, 1.0);
}
