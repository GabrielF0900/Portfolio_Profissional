float getHexagonDistance(vec2 q) {
  return max(abs(q.x) * 1.1547, abs(q.x) * 0.57735 + abs(q.y));
}
float getBadgeShape(vec2 q, float imageAlpha) {
  return smoothstep(0.978, 0.965, getHexagonDistance(q));
}
