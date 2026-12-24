varying vec2 vUv;
varying float vFacing;
uniform float uTime, uStrength;
void main() {
  float y = vUv.y * 1100.0, top = uStrength * 1100.0;
  float slow = fract(y * 0.011 - uTime * 0.85), fast = fract(y * 0.026 - uTime * 1.25 + 0.4);
  float packets = 2.2 * exp(-pow((slow - 0.5) * 9.0, 2.0)) + 1.2 * exp(-pow((fast - 0.5) * 12.0, 2.0));
  float light = pow(vFacing, 1.4) * (0.75 + packets) * smoothstep(top, top - 90.0, y);
  vec3 color = mix(vec3(0.2, 0.58, 1.0), vec3(1.0), pow(vFacing, 4.0) * 0.75);
  gl_FragColor = vec4(color * light * min(uStrength * 6.0, 1.0), 1.0);
}
