uniform float uTime;
vec3 drawScreen(vec3 k, vec2 P) {
  float x = P.x * 0.017 + uTime * 0.42;
  float y = 322.0 - (sin(x) * 20.0 + sin(x * 2.3 + 1.0) * 13.0 + sin(x * 4.1) * 6.0),
    dy = -(cos(x) * 20.0 + cos(x * 2.3 + 1.0) * 30.0 + cos(x * 4.1) * 25.0) * 0.017;
  float dn = step(46.0, P.x) * step(P.x, 560.0);
  float dl = abs(P.y - y) / sqrt(1.0 + dy * dy);
  k = mix(k, k + vec3(0.1, 0.55, 0.4) * 0.55, dn * smoothstep(390.0, y, P.y) * step(y, P.y));
  k = mix(k, vec3(0.4, 0.96, 0.74), dn * fill(dl - 3.6));
  float X = 560.0 * 0.017 + uTime * 0.42,
    Y = 322.0 - (sin(X) * 20.0 + sin(X * 2.3 + 1.0) * 13.0 + sin(X * 4.1) * 6.0);
  float r = length(P - vec2(560.0, Y));
  k += vec3(0.4, 1.0, 0.75) * exp(-r * r / 500.0) * (0.6 + 0.4 * sin(uTime * 4.0));
  k = mix(k, vec3(1.0), fill(r - 10.0));
  return k;
}
