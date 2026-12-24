precision highp sampler3D;
varying vec2 vUv;
uniform sampler3D uTufts;
uniform float uTime, uOpacity, uGlow;
float sphere(vec3 q, vec3 c, float r) {
  return length(q - c) - r;
}
float smoothUnion(float a, float b) {
  float h = max(0.14 - abs(a - b), 0.0) / 0.14;
  return min(a, b) - h * h * 0.035;
}
float cloudShape(vec3 q) {
  float t = uTime * 0.35;
  float d = sphere(q, vec3(-0.17, 0.1 + 0.01 * sin(t), 0.0), 0.31);
  d = smoothUnion(d, sphere(q, vec3(0.2, 0.06 + 0.01 * sin(t + 1.6), 0.04), 0.285));
  d = smoothUnion(d, sphere(q, vec3(-0.42, -0.05 + 0.008 * sin(t + 2.7), 0.02), 0.225));
  d = smoothUnion(d, sphere(q, vec3(0.52, -0.07, -0.02), 0.195));
  d = smoothUnion(d, sphere(q, vec3(0.08, -0.08, 0.16), 0.25));
  d = smoothUnion(d, sphere(q, vec3(-0.66, -0.14, 0.0), 0.115));
  d = smoothUnion(d, sphere(q, vec3(-0.22, -0.1, 0.18), 0.2));
  return max(d, -(q.y + 0.225) + 0.0);
}
float cloudDensity(vec3 q, float fino) {
  float d = cloudShape(q);
  if (d > 0.24) return 0.0;
  vec3 w = q * 0.72 + vec3(uTime * 0.01, -uTime * 0.004, uTime * 0.006);
  float n = texture(uTufts, w).r;
  float e = (n - 0.52) * 0.3;
  if (fino > 0.5) {
    float n2 = texture(uTufts, w * 2.7 + 0.31 + uTime * 0.006).r;
    e += (n2 - 0.5) * 0.11;
  }
  float base = smoothstep(-0.235, -0.14, q.y + (n - 0.5) * 0.08);
  return smoothstep(0.035, -0.075, d - e) * base;
}
void main() {
  vec2 q = (vUv - 0.5) * vec2(2.12, 1.48);
  if (length(q * vec2(0.95, 1.5)) > 1.06) discard;
  float al = 0.0,
    T1 = 1.0;
  vec3 c = vec3(0.0);
  vec3 S = normalize(vec3(-0.5, 0.78, 0.42));
  float ji = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  const int N = RAY_STEPS;
  float dz = 1.02 / float(N);
  for (int i = 0; i < N; i++) {
    vec3 r = vec3(q, 0.5 - (float(i) + ji) * dz);
    float d = cloudDensity(r, 1.0);
    if (d > 0.01) {
      float o =
        cloudDensity(r + S * 0.07, 0.0) * 0.9 +
        cloudDensity(r + S * 0.17, 0.0) * 1.1 +
        cloudDensity(r + S * 0.32, 0.0) * 0.9;
      float lz = exp(-o * 1.5) * 0.82 + exp(-o * 0.38) * 0.22;
      float al2 = clamp(0.5 + r.y * 1.35, 0.0, 1.0);
      vec3 k =
        vec3(1.0, 0.965, 0.91) * lz * 1.75 +
        mix(vec3(0.1, 0.15, 0.33), vec3(0.34, 0.46, 0.76), al2) * 0.52;
      k +=
        vec3(1.0, 0.62, 0.32) *
        uGlow *
        exp(-dot(r - vec3(0.0, -0.18, 0.05), r - vec3(0.0, -0.18, 0.05)) * 7.0) *
        1.5;
      float e = 1.0 - exp(-d * dz * 17.0);
      c += T1 * e * k;
      T1 *= 1.0 - e;
      if (T1 < 0.02) break;
    }
  }
  al = 1.0 - T1;
  c /= max(al, 0.001);
  c = 1.0 - exp(-c * 1.5);
  float bo2 = smoothstep(1.06, 0.88, length(q * vec2(0.95, 1.5)));
  gl_FragColor = vec4(c, al * uOpacity * bo2);
}
