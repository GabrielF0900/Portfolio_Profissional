uniform float uTime, uGrowth, uVoice, uRadius, uOpacity, uCloudMorph, uHaloMorph;
uniform vec3 uCenter;
float cloudOutline(float a) {
  vec2 d = vec2(cos(a), sin(a));
  float m = 0.0;
  vec3 b[5];
  b[0] = vec3(-0.58, -0.12, 0.36);
  b[1] = vec3(-0.2, 0.2, 0.46);
  b[2] = vec3(0.28, 0.12, 0.42);
  b[3] = vec3(0.64, -0.14, 0.34);
  b[4] = vec3(0.0, -0.12, 0.38);
  for (int i = 0; i < 5; i++) {
    float q = dot(d, b[i].xy),
      e = q * q - dot(b[i].xy, b[i].xy) + b[i].z * b[i].z;
    if (e > 0.0) m = max(m, q + sqrt(e));
  }
  if (d.y < -0.01) m = min(m, -0.44 / d.y);
  return m;
}
vec3 spiralPoint(float t, float k, out float env, out float a) {
  env = pow(sin(3.14159 * pow(clamp(t, 0.0, 1.0), 0.72)), 0.8);
  a = t * 15.2 - uTime * 0.42 + k * 0.9 * t;
  float ra = 0.05 + pow(t, 0.86) * 0.98;
  ra += k * 0.46 * env * (1.0 + 0.35 * sin(uTime * 0.55 + t * 6.0));
  ra *= 1.0 + 0.035 * sin(uTime * 0.9);
  ra += (uVoice * 0.13 * sin(t * 34.0 - uTime * 9.0) + 0.012 * sin(t * 52.0 - uTime * 2.4)) * env;
  float y =
    sin(t * 7.4 + uTime * 0.8 + k * 2.6) * 0.2 * env +
    k * 0.4 * sin(t * 4.0 + uTime * 0.33) +
    uVoice * 0.2 * sin(t * 22.0 - uTime * 7.0 + k * 5.0) * env +
    0.03 * sin(k * 18.0 + t * 20.0 + uTime * 1.3) * env;
  vec3 p = vec3(cos(a) * ra, y, sin(a) * ra);
  float ti = 0.98 + sin(uTime * 0.31) * 0.13;
  p.yz = mat2(cos(ti), sin(ti), -sin(ti), cos(ti)) * p.yz;
  float gi = sin(uTime * 0.21) * 0.3;
  p.xz = mat2(cos(gi), -sin(gi), sin(gi), cos(gi)) * p.xz;
  if (uCloudMorph > 0.001) {
    float an = t * 12.566 - uTime * 0.1,
      es = 0.16 + 0.84 * pow(clamp(t * 0.72 + (k + 0.5) * 0.28, 0.0, 1.0), 0.62);
    float rn =
      cloudOutline(an) *
      es *
      (1.0 +
        0.025 * sin(an * 5.0 + uTime * 1.2 + k * 9.0) +
        uVoice * 0.022 * sin(an * 9.0 - uTime * 8.0));
    vec3 c = vec3(cos(an) * rn, sin(an) * rn + 0.02, k * 0.5 + 0.12 * sin(an * 2.0 + uTime * 0.6));
    float gg = 0.16 * sin(uTime * 0.4);
    c.xz = mat2(cos(gg), -sin(gg), sin(gg), cos(gg)) * c.xz;
    p = mix(p, c * 1.06, uCloudMorph);
    /* as pontas da fita se apagam, para a nuvem nao mostrar onde ela comeca e termina */
    float ends = smoothstep(0.0, 0.1, t) * smoothstep(1.0, 0.9, t);
    env = mix(env, 0.72 * ends, uCloudMorph);
  }
  if (uHaloMorph > 0.001) {
    float an = t * 12.566 * 2.0 - uTime * 0.5,
      w = k * 0.2 + 0.045 * sin(an * 3.0 + uTime * 1.4 + k * 8.0);
    float R = 0.86 + w + uVoice * 0.05 * sin(an * 12.0 - uTime * 9.0);
    vec3 c = vec3(cos(an) * R, sin(an) * R * 0.96, w * 1.4 + 0.1 * sin(an + uTime * 0.7));
    p = mix(p, c, uHaloMorph);
    env = mix(env, 0.62, uHaloMorph);
  }
  return p;
}
vec3 spiralColor(float t, float k) {
  vec3 c = mix(
    vec3(0.95, 0.98, 1.0),
    vec3(0.2, 0.72, 1.0),
    smoothstep(0.04, 0.34, t + abs(k) * 0.2)
  );
  c = mix(c, vec3(0.26, 0.34, 1.0), smoothstep(0.34, 0.62, t));
  c = mix(c, vec3(0.72, 0.34, 1.0), smoothstep(0.56, 0.8, t + k * 0.18) * 0.75);
  return mix(c, vec3(1.0, 0.56, 0.26), smoothstep(0.74, 1.0, t) * (0.6 + k * 0.8));
}
float lightPulse(float t) {
  return pow(0.5 + 0.5 * sin(t * 13.0 - uTime * 2.6), 6.0) +
  uVoice * pow(0.5 + 0.5 * sin(t * 30.0 - uTime * 11.0), 3.0);
}
