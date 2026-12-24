uniform float uTime;
vec3 orbitPoint(vec4 A, vec4 C, float s) {
  float w = (C.x * uTime + C.y) * 6.28318 - s * sign(C.x) * TAIL_LENGTH;
  vec3 p = vec3(cos(w) * A.x + A.z, 0.0, sin(w) * A.y);
  float c = cos(A.w),
    n = sin(A.w);
  p = vec3(p.x, p.y * c - p.z * n, p.y * n + p.z * c);
  c = cos(C.w);
  n = sin(C.w);
  return vec3(p.x * c - p.y * n, p.x * n + p.y * c, p.z);
}
