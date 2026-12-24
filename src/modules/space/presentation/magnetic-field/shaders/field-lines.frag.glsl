uniform float uTime, uOpacity, uImpact;
varying vec4 vLine;
void main() {
  float w = exp(-vLine.y * vLine.y * 3.6);
  float f = fract(vLine.x - uTime * 0.1 + vLine.z),
    p = smoothstep(0.8, 1.0, f);
  float x = smoothstep(0.0, 0.05, vLine.x) * smoothstep(1.0, 0.95, vLine.x);
  vec3 c = mix(vec3(0.16, 0.52, 1.0), vec3(0.42, 0.95, 1.0), p + uImpact * 0.5);
  gl_FragColor = vec4(c * w * x * vLine.w * (0.34 + 0.55 * p + 0.5 * uImpact) * uOpacity, 1.0);
}
