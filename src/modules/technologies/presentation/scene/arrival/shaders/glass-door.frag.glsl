varying vec2 vUv;
varying vec3 vNormal, vWorldPosition;
void main() {
  vec2 m = min(vUv, 1.0 - vUv) * vec2(1.6, 3.3);
  float frame = smoothstep(0.035, 0.02, min(m.x, m.y));
  float sheen = exp(-pow((vUv.x + vUv.y * 0.6 - 0.75) * 5.0, 2.0)) * 0.2;
  gl_FragColor = vec4(
    mix(vec3(0.45, 0.72, 1.0), vec3(0.8, 0.92, 1.0), frame),
    0.09 + sheen + frame * 0.8
  );
}
