varying vec2 vPoint;
varying vec3 vWorldPosition;
varying float vSeed;
void main() {
  float r = length(vPoint);
  float angle = atan(vPoint.y, vPoint.x) - uTime * (3.2 + vSeed * 1.4) - r * 0.7;
  float blade = smoothstep(-0.2, 0.3, sin(angle * 5.0));
  vec3 c = mix(vec3(0.012, 0.018, 0.036), vec3(0.13, 0.16, 0.24), blade);
  float grille =
    smoothstep(0.27, 0.24, r) +
    smoothstep(0.025, 0.01, abs(r - 0.62)) * 0.6 +
    smoothstep(0.025, 0.01, abs(r - 0.96)) * 0.6;
  c = mix(c, vec3(0.22, 0.27, 0.38), grille);
  gl_FragColor = vec4(toneMap(addDuskAir(c, vWorldPosition, uCameraPosition)), 1.0);
}
