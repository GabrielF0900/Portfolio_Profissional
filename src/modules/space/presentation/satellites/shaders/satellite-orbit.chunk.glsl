uniform float uTime;
vec3 orbitPoint(vec3 o, out vec3 t) {
  float i = 0.925,
    w = o.y + uTime * 0.032,
    c = cos(w),
    s = sin(w);
  float R = 1.082 + o.z;
  vec3 p = vec3(c, s * sin(i), s * cos(i)),
    q = vec3(-s, c * sin(i), c * cos(i));
  float a = cos(o.x),
    b = sin(o.x);
  mat3 m = mat3(a, 0.0, -b, 0.0, 1.0, 0.0, b, 0.0, a);
  t = m * q;
  return m * p * R;
}
