varying float vProgress, vOrder, vCloseness;
uniform float uTime, uOpacity;
void main() {
  float s = fract(uTime * 0.22 + vOrder * 7.3) * 2.2 - 0.4,
    d = s - vProgress;
  float o = 0.34 + exp(-d * d * 120.0) * 1.9;
  gl_FragColor = vec4(
    mix(vec3(0.25, 0.55, 1.0), vec3(1.0, 0.72, 0.42), exp(-d * d * 60.0)) *
      o *
      mix(0.35, 1.0, vCloseness * 0.5 + 0.5) *
      smoothstep(vOrder, vOrder + 0.3, uOpacity * 1.3),
    1.0
  );
}
