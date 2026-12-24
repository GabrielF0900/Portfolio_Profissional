varying vec2 vUv;
varying float vFacing;
uniform float uTime, uStrength;
void main() {
  float y = vUv.y * 1100.0, top = uStrength * 1100.0;
  float light = pow(vFacing, 3.2) * 0.22 * (1.0 + 0.35 * sin(y * 0.05 - uTime * 4.0));
  light *= smoothstep(top, top - 90.0, y) * min(uStrength * 6.0, 1.0);
  gl_FragColor = vec4(vec3(0.2, 0.55, 1.0) * light, 1.0);
}
