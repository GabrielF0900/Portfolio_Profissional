varying vec2 vUv;
uniform sampler2D uNoise;
uniform float uTime, uOpacity, uActiveArea, uNeedleAngle;
void main() {
  vec2 q = (vUv - 0.5) * 1.2;
  float d = length(q),
    an = atan(q.y, q.x);
  float k = mod((an - 0.5236) / 1.0472, 6.0);
  float e = abs(mod(k - uActiveArea - 0.5 + 3.0, 6.0) - 3.0);
  float se = smoothstep(0.52, 0.44, e) * smoothstep(0.205, 0.215, d) * smoothstep(0.598, 0.59, d);
  vec3 c =
    vec3(1.0, 0.55, 0.22) *
    se *
    (0.2 + 0.12 * exp(-pow((d - 0.2 - 0.42 * fract(uTime * 0.45)) * 20.0, 2.0)) * 3.0);
  float t = mod(an - uTime * 0.45, 6.28318) / 6.28318;
  c += vec3(0.15, 0.45, 1.0) * pow(t, 4.0) * 0.34 * smoothstep(0.598, 0.58, d);
  float w = fract(uTime * 0.16);
  c += vec3(0.25, 0.6, 1.0) * exp(-pow((d - w * 0.6) * 36.0, 2.0)) * (1.0 - w) * 0.7;
  float h = texture2D(uNoise, q * 0.55 + uTime * 0.004).r;
  float ln = abs(fract(h * 9.0) - 0.5);
  c += vec3(0.16, 0.4, 0.95) * smoothstep(0.1, 0.0, ln) * 0.38 * smoothstep(0.598, 0.5, d);
  float dn = mod(an - uNeedleAngle - 1.5708 + 3.14159, 6.28318) - 3.14159;
  c += vec3(1.0, 0.62, 0.28) * exp(-dn * dn * 30.0) * smoothstep(0.6, 0.1, d) * 0.4;
  gl_FragColor = vec4(c * uOpacity * step(d, 0.6), 1.0);
}
