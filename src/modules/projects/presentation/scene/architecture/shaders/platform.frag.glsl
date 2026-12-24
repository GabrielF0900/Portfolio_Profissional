varying vec2 vUv;
uniform float uOpacity, uHighlight;
uniform vec3 uAccent;
void main() {
  vec2 p = (vUv - 0.5) * vec2(3.02, 1.9);
  float ab = smoothstep(0.0, 0.55, uOpacity),
    b = getRoundedBoxDistance(p, vec2(1.46, 0.9) * mix(0.35, 1.0, ab), 0.13);
  if (b > 0.06) discard;
  float d = smoothstep(0.004, -0.004, b);
  vec3 k = mix(vec3(0.01, 0.022, 0.075), vec3(0.022, 0.052, 0.155), vUv.y);
  vec2 g = abs(fract(p * 8.0) - 0.5);
  float l = smoothstep(0.485, 0.5, max(g.x, g.y));
  k += vec3(0.1, 0.25, 0.62) * l * 0.5;
  float on = length(p * vec2(1.0, 1.5));
  k += uAccent * l * exp(-pow((on - mod(uTime * 0.55, 3.2)) * 5.0, 2.0)) * 0.6;
  float an = atan(p.y, p.x) / 6.28318,
    s = fract(an - uTime * 0.07);
  float bo = exp(-abs(b) * 170.0);
  vec3 e =
    mix(vec3(0.45, 0.72, 1.0), uAccent, 0.35) *
    (bo * (0.65 + exp(-s * 6.0) * smoothstep(0.0, 0.05, s) * 2.4 + uHighlight * 1.1) + exp(-abs(b) * 26.0) * 0.16);
  k += getNetworkLight(p);
  float al = d * 0.8;
  float edge = max(max(e.r, e.g), e.b);
  float alpha = al + (1.0 - al) * edge;
  gl_FragColor = vec4(
    (k * d + e) / max(alpha, 0.001),
    clamp(alpha, 0.0, 1.0) * smoothstep(0.0, 0.3, uOpacity)
  );
}
