varying vec2 vSailUv;
varying vec3 vWorldPosition;
varying float vIsJib;
void main() {
  vec3 n = normalize(cross(dFdx(vWorldPosition), dFdy(vWorldPosition))),
    v = normalize(uCameraPosition - vWorldPosition);
  if (dot(n, v) < 0.0) n = -n;
  vec3 c = vec3(0.86, 0.78, 0.66);
  float cs = smoothstep(0.02, 0.0, abs(fract(vSailUv.x * 5.0) - 0.5));
  c *= 1.0 - cs * 0.16;
  c *= 0.93 + 0.07 * valueNoise(vSailUv * 40.0);
  if (vIsJib < 0.5) {
    vec2 e = (vSailUv - vec2(0.56, 0.6)) * vec2(1.0, 1.25);
    float r = length(e),
      a = atan(e.y, e.x);
    float s =
      smoothstep(0.115, 0.108, r) +
      step(0.13, r) * smoothstep(0.2, 0.19, r) * step(0.0, cos(a * 12.0) - 0.2);
    c = mix(c, vec3(0.78, 0.24, 0.1), clamp(s, 0.0, 1.0) * 0.85);
  }
  vec3 o =
    c *
    (vec3(0.05, 0.08, 0.15) +
      vec3(0.12, 0.17, 0.26) * max(dot(n, normalize(vec3(-0.5, 0.6, 0.5))), 0.0));
  float tr = pow(max(dot(-v, uSunDirection), 0.0), 3.0);
  o +=
    c *
    uDawn *
    (vec3(1.0, 0.6, 0.3) * (0.42 + 0.85 * tr) * (0.72 + 0.45 * vSailUv.y) +
      vec3(0.24, 0.2, 0.3) * max(dot(n, v), 0.0) * 0.5);
  gl_FragColor = vec4(toneMap(o), 1.0);
}
