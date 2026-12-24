uniform vec3 uLaunchPoint, uLaunchSpeed;
uniform vec2 uHeading;
uniform float uElapsed, uLength, uRoll, uStiffness;
vec3 pathPoint(float t) {
  float y = uLaunchSpeed.y * t - 0.5 * uLaunchSpeed.z * t * t;
  y = y < -uLength * 0.9 ? -uLength * 0.9 - (1.0 - exp((y + uLength * 0.9) * 0.3)) : y;
  return vec3(uLaunchSpeed.x * t, y, 0.0);
}
vec3 bendBody(vec3 q, vec3 n0, out vec3 n) {
  float v = length(vec2(uLaunchSpeed.x, uLaunchSpeed.y - uLaunchSpeed.z * uElapsed)),
    t = uElapsed + q.x * uLength / max(v, 0.5);
  vec3 c = pathPoint(t),
    e = normalize(pathPoint(t + 0.02) - pathPoint(t - 0.02));
  if (uStiffness > 0.0) {
    vec3 e0 = normalize(pathPoint(uElapsed + 0.02) - pathPoint(uElapsed - 0.02));
    c = mix(c, pathPoint(uElapsed) + e0 * q.x * uLength, uStiffness);
    e = normalize(mix(e, e0, uStiffness));
  }
  vec3 u = vec3(-e.y, e.x, 0.0);
  float a = uRoll * smoothstep(0.0, 1.0, uElapsed * uLaunchSpeed.z / (2.0 * uLaunchSpeed.y)),
    s = sin(a),
    z = cos(a);
  vec3 b = vec3(q.x, q.y * z - q.z * s, q.y * s + q.z * z) * uLength,
    m = vec3(n0.x, n0.y * z - n0.z * s, n0.y * s + n0.z * z);
  float ca = sin(uElapsed * 9.0) * 0.05 * smoothstep(-0.1, -0.5, q.x) * uLength;
  c += u * (b.y + ca);
  c.z += b.z;
  n = e * m.x + u * m.y + vec3(0.0, 0.0, 1.0) * m.z;
  n = vec3(n.x * uHeading.x - n.z * uHeading.y, n.y, n.x * uHeading.y + n.z * uHeading.x);
  return uLaunchPoint +
  vec3(c.x * uHeading.x - c.z * uHeading.y, c.y, c.x * uHeading.y + c.z * uHeading.x);
}
