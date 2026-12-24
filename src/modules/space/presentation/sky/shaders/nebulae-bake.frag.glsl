varying vec3 p;
uniform vec3 uDirections[9], uShapes[9], uInnerColors[9], uOuterColors[9];
void main() {
  vec3 v = normalize(p),
    o = vec3(0.0);
  vec3 e = normalize(vec3(0.35, 0.86, -0.36));
  float fx = dot(v, e);
  float w = fractalNoise(v * 3.0 + 11.0);
  float fa = exp(-pow((fx + (w - 0.5) * 0.22) / 0.17, 2.0));
  float po = smoothstep(0.38, 0.72, fractalNoise(v * 5.0 + w * 1.6));
  o +=
    fa *
    mix(vec3(0.022, 0.05, 0.17), vec3(0.13, 0.06, 0.16), smoothstep(0.35, 0.65, w)) *
    (0.15 + po) *
    0.62;
  o *= 1.0 - 0.75 * smoothstep(0.52, 0.72, fractalNoise(v * 8.0 + 4.0)) * fa;
  for (int i = 0; i < 9; i++) {
    float an = acos(clamp(dot(v, uDirections[i]), -1.0, 1.0)) / uShapes[i].x;
    if (an > 1.7) continue;
    vec3 s = v * (2.6 / uShapes[i].x) + uShapes[i].z;
    vec3 wp = vec3(fractalNoise(s * 0.7), fractalNoise(s * 0.7 + 5.2), fractalNoise(s * 0.7 + 9.4));
    vec3 t = s + (wp - 0.5) * 3.0;
    float m = smoothstep(1.25, 0.05, an + (wp.x - 0.5) * 1.5);
    float g = pow(smoothstep(0.3, 0.8, fractalNoise(t)), 1.35);
    float fi = pow(ridgedNoise(t * 0.9 + 2.0), 3.2);
    float es = smoothstep(0.5, 0.7, fractalNoise(t * 1.7 + 20.0));
    vec3 c = mix(
      uOuterColors[i],
      uInnerColors[i],
      smoothstep(0.1, 0.75, g * 1.15 + fi * 0.3 - an * 0.18)
    );
    c = max(mix(vec3(dot(c, vec3(0.33))), c, 1.12), 0.0);
    c += vec3(1.0, 0.9, 0.85) * pow(fi * g, 3.0) * 1.6;
    o += c * m * (g * 0.62 + fi * g * 1.05) * (1.0 - es * 0.72) * uShapes[i].y * 0.9;
  }
  o = 1.0 - exp(-o * 1.25);
  gl_FragColor = vec4(sqrt(o), 1.0);
}
