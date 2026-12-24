varying vec2 vUv;
uniform float uIntensity;
void main() {
  float d = length(vUv);
  float g =
    exp(-d * d * 60.0) * 1.1 +
    exp(-d * 8.0) * 0.55 +
    exp(-abs(vUv.y) * 70.0) * exp(-abs(vUv.x) * 4.5) * 0.35;
  gl_FragColor = vec4(vec3(1.0, 0.82, 0.52) * g * uIntensity * smoothstep(1.0, 0.6, d), 1.0);
}
