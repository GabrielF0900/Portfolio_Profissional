varying vec2 vUv;
varying vec3 vWorldPosition;
uniform float uTime, uProximity, uPatternScale, uSeed;
uniform vec3 uSunDirection, uCameraPosition;
uniform sampler2D uNoise;
float cloudDensity(vec2 q, vec2 w) {
  return texture2D(uNoise, q * 0.17 + w * 0.4 + uSeed).r * 0.42 +
  texture2D(uNoise, q * 0.47 + w + uSeed).b * 0.34;
}
void main() {
  vec2 q =
    (vUv - 0.5) * PATCH_DEGREES * uPatternScale + uTime * vec2(0.0045, 0.0016) * (1.0 + uSeed);
  float zona = smoothstep(0.34, 0.62, texture2D(uNoise, q * 0.085 + uSeed + 0.2).g);
  if (zona * uProximity < 0.02) discard;
  float r0 = textureLod(uNoise, q * 0.12, 4.0).r;
  vec2 w =
    (vec2(
      textureLod(uNoise, q * 0.12 + vec2(0.0, 0.03), 4.0).r,
      textureLod(uNoise, q * 0.12 + vec2(0.03, 0.0), 4.0).r
    ) -
      r0) *
      0.55 +
    vec2(sin(uTime * 0.05 + r0 * 9.0), cos(uTime * 0.043 + r0 * 7.0)) * 0.035;
  vec3 N = normalize(vWorldPosition),
    le = normalize(cross(vec3(0.0, 1.0, 0.0), N)),
    no = cross(N, le);
  vec2 Ls = normalize(vec2(dot(uSunDirection, le), dot(uSunDirection, no)) + 1e-4);
  float a = cloudDensity(q, w),
    b = cloudDensity(q + Ls * 0.075, w);
  a +=
    texture2D(uNoise, q.yx * 1.9 + w * 2.0 - uSeed).b * 0.15 +
    texture2D(uNoise, q * 5.3 - w).r * 0.09;
  b += 0.135;
  vec2 c = abs(vUv - 0.5) * 2.0;
  float d = distance(vWorldPosition, uCameraPosition);
  float o =
    smoothstep(0.55, 0.74, a + zona * 0.07) *
    zona *
    smoothstep(1.0, 0.7, max(c.x, c.y)) *
    uProximity *
    smoothstep(0.002, 0.018, d);
  float so = dot(N, uSunDirection),
    dia = smoothstep(-0.14, 0.4, so),
    l = clamp(0.55 + (a - b) * 4.6, 0.0, 1.0);
  vec3 k =
    mix(vec3(0.05, 0.075, 0.15), vec3(0.34, 0.44, 0.68), l * l) * mix(0.55, 1.25, dia) +
    vec3(1.0, 0.86, 0.72) * dia * (0.22 + 0.62 * l);
  k += vec3(1.0, 0.42, 0.18) * exp(-pow((so - 0.02) / 0.1, 2.0)) * 0.26 * l;
  float f = 1.0 - max(dot(N, normalize(uCameraPosition - vWorldPosition)), 0.0);
  k = mix(k, vec3(0.1, 0.24, 0.55), pow(f, 6.0) * 0.7);
  gl_FragColor = vec4(k, o * 0.8);
}
