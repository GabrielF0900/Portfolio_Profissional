uniform float uTime;
/* emendas das chapas, sinais que correm pelo aro e farois que piscam */
vec3 getSurfaceGlow(vec3 o, vec3 k) {
  float r = length(o.xy),
    an = atan(o.y, o.x) / 6.28318;
  float isRim = smoothstep(0.31, 0.325, r) * smoothstep(0.41, 0.4, r);
  float seam = smoothstep(0.06, 0.02, abs(fract(an * 48.0) - 0.5) - 0.42);
  float s1 = fract(an - uTime * 0.11),
    s2 = fract(-an * 2.0 - uTime * 0.07);
  vec3 z = -k * isRim * (1.0 - seam) * 0.3;
  z += vec3(0.1, 0.55, 1.0) * isRim * exp(-s1 * 8.0) * 0.75;
  z += vec3(0.6, 0.24, 1.0) * isRim * exp(-s2 * 12.0) * 0.4;
  float isLamp = step(1.0, max(k.r, max(k.g, k.b)));
  z += k * isLamp * 0.45 * sin(uTime * 2.2 + an * 50.0);
  return z;
}
