varying vec2 u;
float gs(vec2 p, float s) {
  return exp(-dot(p, p) / (s * s));
}
void main() {
  vec2 p = u * vec2(1.0, 0.5);
  p.y += p.x * p.x * p.x * 0.05;
  vec2 q = vec2(p.x, p.y / 0.235);
  float r = length(q),
    a = atan(q.y, q.x);
  vec3 s = vec3(q * 7.0, 1.0);
  float w = fractalNoise(s) - 0.5;
  float w2 = fractalNoise(vec3(p * 22.0, 4.0)) - 0.5;
  float rr = r + w * 0.13 + w2 * 0.07;
  float es = log(max(rr, 0.02)) * 3.6;
  float br = 0.5 + 0.5 * cos(2.0 * (a - es) + w * 3.0);
  float br2 = 0.5 + 0.5 * cos(3.0 * (a - es * 1.12) + 1.3 + w * 4.0);
  float disco = exp(-rr * 3.7) * smoothstep(1.02, 0.55, rr);
  float ne = fractalNoise(vec3(p * vec2(30.0, 44.0), 3.0));
  vec3 o =
    mix(vec3(1.0, 0.74, 0.46), vec3(0.34, 0.54, 1.0), smoothstep(0.1, 0.46, rr)) *
    disco *
    (0.75 + 0.7 * br * smoothstep(0.12, 0.4, rr)) *
    (0.72 + 0.6 * ne) *
    1.5;
  float an = smoothstep(0.2, 0.0, abs(rr - 0.58 - 0.04 * sin(a * 2.0))) * 0.2 * (0.5 + ne);
  o += vec3(0.42, 0.6, 1.0) * an * smoothstep(0.95, 0.6, rr);
  float lado = mix(0.4, 1.0, smoothstep(0.25, -0.55, q.y));
  float po = 0.0;
  po += smoothstep(0.085, 0.0, abs(rr - 0.33 - 0.02 * sin(a * 2.0 + 1.0))) * 0.9;
  po += smoothstep(0.08, 0.0, abs(rr - 0.47 - 0.03 * cos(a))) * 0.85;
  po += smoothstep(0.06, 0.0, abs(rr - 0.215)) * 0.6;
  po += smoothstep(0.08, 0.0, abs(rr - 0.7)) * 0.55;
  po *= 0.12 + 1.15 * smoothstep(0.36, 0.62, fractalNoise(vec3(p * vec2(17.0, 30.0), 8.0)));
  o *= 1.0 - clamp(po * lado * 0.85, 0.0, 0.8);
  o *= mix(vec3(1.0), vec3(1.0, 0.72, 0.5), clamp(po * lado, 0.0, 1.0) * 0.6);
  float hii =
    smoothstep(0.76, 0.86, noise3(vec3(p * vec2(92.0, 120.0), 5.0))) *
    smoothstep(0.2, 0.4, rr) *
    smoothstep(0.9, 0.62, rr) *
    (0.3 + br);
  o +=
    mix(vec3(1.0, 0.36, 0.46), vec3(0.52, 0.74, 1.0), step(0.5, noise3(vec3(p * 40.0, 9.0)))) *
    hii *
    0.42;
  float bo = length(p / vec2(1.0, 0.62));
  o +=
    vec3(1.0, 0.86, 0.66) *
    (exp(-bo * 17.0) * 1.15 + exp(-bo * 60.0) * 1.6 + exp(-bo * 7.0) * 0.16);
  float gr = hash3(vec3(floor(u * vec2(900.0, 450.0)), 2.0));
  o += vec3(0.85, 0.92, 1.0) * step(0.9925, gr) * (disco * 1.7 + 0.02) * fract(gr * 977.0);
  o +=
    vec3(1.0, 0.9, 0.76) *
    (gs(p - vec2(0.055, -0.155), 0.017) * 0.9 + gs(p - vec2(0.055, -0.155), 0.045) * 0.16);
  vec2 k = p - vec2(-0.17, 0.205);
  k =
    mat2(
       0.8,  0.6,
      -0.6,  0.8
    ) *
    k;
  o +=
    vec3(0.86, 0.88, 1.0) *
    (gs(k / vec2(1.9, 1.0), 0.02) * 0.36 + gs(k / vec2(1.9, 1.0), 0.048) * 0.14);
  o *= smoothstep(1.0, 0.86, abs(u.x)) * smoothstep(1.0, 0.8, abs(u.y));
  o = 1.0 - exp(-o * 1.5);
  gl_FragColor = vec4(sqrt(o), 1.0);
}
