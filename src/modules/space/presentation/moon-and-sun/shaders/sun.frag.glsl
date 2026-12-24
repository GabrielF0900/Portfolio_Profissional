varying vec2 q;
uniform sampler2D uNoise;
uniform vec2 uEarthDirection;
uniform float uTime, uOpacity, uFlare;
void main() {
  float d = length(q),
    w = fwidth(d);
  if (d > 8.9) discard;
  vec2 e = q / max(d, 0.001);
  vec3 o = vec3(0.0);
  /* coroa: fios que saem do disco e mudam devagar */
  float fl = uFlare;
  float f = texture2D(uNoise, e * 0.33 + vec2(uTime * 0.006, -uTime * 0.004)).r,
    f2 = texture2D(uNoise, e.yx * 0.71 + vec2(-uTime * 0.009, uTime * 0.007) + d * 0.012).b,
    fo = max(d - 1.0, 0.0);
  float co = exp(-fo * (2.6 - 1.5 * f)) * (0.55 + 0.75 * f2);
  o += mix(vec3(1.0, 0.8, 0.5), vec3(1.0, 0.4, 0.12), smoothstep(0.0, 1.6, fo)) * co * 1.05;
  o +=
    vec3(1.0, 0.56, 0.24) * exp(-fo * 0.62) * 0.26 + vec3(0.62, 0.4, 0.55) * exp(-fo * 0.3) * 0.075;
  float rx =
    pow(max(abs(e.x), abs(e.y)), 90.0) +
    pow(max(abs(e.x + e.y), abs(e.x - e.y)) * 0.7071, 130.0) * 0.55;
  o += vec3(1.0, 0.84, 0.62) * rx * exp(-fo * 0.62) * 0.42;
  /* erupcao: clarao na borda voltada para a Terra e um arco de plasma preso ao disco */
  if (fl > 0.001) {
    float l = dot(e, uEarthDirection);
    o += vec3(1.0, 0.62, 0.28) * fl * exp(-fo * 0.9) * smoothstep(0.2, 1.0, l) * 1.1;
    vec2 y = q - uEarthDirection * (1.0 + 0.25 * fl);
    float R = 0.25 + 0.75 * fl,
      ar = length(y * vec2(1.0, 1.0)) + 0.1 * sin(atan(y.y, y.x) * 5.0 + uTime * 2.0);
    o += vec3(1.0, 0.5, 0.2) * exp(-pow((ar - R) / 0.11, 2.0)) * fl * (0.6 + 0.8 * f2);
  }
  float al = 0.0;
  if (d < 1.0 + w) {
    float z = sqrt(max(1.0 - d * d, 0.0));
    vec2 v = q / (1.0 + z * 0.6);
    float g1 = texture2D(uNoise, v * 0.42 + vec2(uTime * 0.0042, uTime * 0.0021)).r,
      g2 = texture2D(uNoise, v.yx * 1.15 + g1 * 0.22 - vec2(uTime * 0.0065, uTime * 0.003)).b,
      g3 = texture2D(uNoise, v * 2.7 + g2 * 0.1 + uTime * 0.004).b;
    float g = g1 * 0.35 + g2 * 0.4 + g3 * 0.3,
      ma = smoothstep(0.3, 0.18, g1) * 0.55;
    vec3 c = mix(vec3(0.96, 0.3, 0.04), vec3(1.0, 0.72, 0.26), smoothstep(0.3, 0.62, g));
    c = mix(c, vec3(1.0, 0.95, 0.74), smoothstep(0.56, 0.8, g)) * (0.72 + 0.6 * z);
    c *= 1.0 - ma;
    c += vec3(1.0, 0.42, 0.1) * pow(1.0 - z, 2.4) * 0.65;
    al = smoothstep(1.0 + w, 1.0 - w, d);
    o = mix(o, c * 1.45, al);
  }
  o *= smoothstep(8.9, 4.0, d);
  o = 1.0 - exp(-o * 1.45);
  gl_FragColor = vec4(o * uOpacity, al * uOpacity);
}
