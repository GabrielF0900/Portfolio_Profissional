varying vec2 vUv;
uniform float uOpacity, uTime, uIndex;
void main() {
  vec2 q = (vUv - 0.5) * 2.0;
  float d = length(q);
  float o =
    exp(-d * d * 150.0) * 2.0 +
    exp(-d * d * 16.0) * 0.6 +
    exp(-abs(q.y) * 60.0) * exp(-abs(q.x) * 4.0) * 0.55 +
    exp(-abs(q.x) * 60.0) * exp(-abs(q.y) * 7.0) * 0.35;
  float w = fract(uTime * 0.25 + uIndex * 0.25);
  o += smoothstep(0.03, 0.0, abs(d - w * 0.8)) * (1.0 - w) * 0.6;
  gl_FragColor = vec4(
    mix(vec3(1.0, 0.66, 0.34), vec3(1.0), exp(-d * d * 90.0)) *
      o *
      uOpacity *
      smoothstep(1.0, 0.7, d),
    1.0
  );
}
