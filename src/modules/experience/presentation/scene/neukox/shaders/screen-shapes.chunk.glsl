float roundedBox(vec2 p, vec2 c, vec2 b, float r) {
  vec2 q = abs(p - c) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
float segment(vec2 p, vec2 a, vec2 b) {
  vec2 q = p - a,
    e = b - a;
  return length(q - e * clamp(dot(q, e) / dot(e, e), 0.0, 1.0));
}
float fill(float d) {
  return smoothstep(1.6, -1.6, d);
}
