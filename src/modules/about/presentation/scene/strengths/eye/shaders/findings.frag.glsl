varying float vFixed;
varying float vOpacity;
void main() {
  vec2 u = (gl_PointCoord - 0.5) * 2.0;
  float d = length(u);
  vec2 a = abs(u);
  float q = max(a.x, a.y);
  float b = smoothstep(0.06, 0.0, abs(q - 0.72)) * step(0.36, min(a.x, a.y));
  float v = smoothstep(0.09, 0.02, abs(d - 0.42));
  vec3 c =
    mix(vec3(1.0, 0.42, 0.16), vec3(0.36, 0.95, 1.0), vFixed) * (exp(-d * d * 26.0) * 1.3 + b) +
    vec3(0.36, 0.95, 1.0) * v * vFixed * 0.5;
  gl_FragColor = vec4(c * vOpacity, 1.0);
}
