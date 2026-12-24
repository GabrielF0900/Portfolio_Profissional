varying vec3 vWorldPosition;
uniform vec3 uSunDirection, uCameraPosition;
uniform float uVisibility, uTime, uAuroraBoost;
void main() {
  vec3 d = normalize(vWorldPosition - uCameraPosition);
  float t = -dot(uCameraPosition, d);
  vec3 q = uCameraPosition + d * t;
  float b = length(q);
  if (b < 0.998) discard;
  float s = dot(q / b, uSunDirection),
    lit = smoothstep(-0.34, 0.5, s);
  float a = max(b - 1.0, 0.0);
  vec3 c =
    vec3(0.1, 0.36, 1.0) * exp(-a * 30.0) * 0.62 + vec3(0.42, 0.74, 1.0) * exp(-a * 130.0) * 0.75;
  c += vec3(1.0, 0.4, 0.15) * exp(-a * 75.0) * exp(-pow((s + 0.03) / 0.13, 2.0)) * 0.5;
  c *= lit;
  vec3 n = q / b;
  if (abs(n.y) > 0.8)
    c +=
      auroraLight(n, uTime) *
      exp(-a * 38.0) *
      (1.0 - smoothstep(-0.1, 0.3, s) * (1.0 - 0.6 * uAuroraBoost)) *
      (0.75 + 2.2 * uAuroraBoost);
  gl_FragColor = vec4(c * uVisibility, 1.0);
}
