uniform vec3 uStart, uEnd, uStartHandle, uEndHandle;
uniform float uRadius;
varying float vProgress, vFacing;
vec3 getPoint(float t) {
  float u = 1.0 - t;
  return
    uStart * u * u * u +
    uStartHandle * 3.0 * u * u * t +
    uEndHandle * 3.0 * u * t * t +
    uEnd * t * t * t;
}
void main() {
  float t = position.y + 0.5;
  vec3 forward = normalize(getPoint(t + 0.01) - getPoint(t - 0.01));
  vec3 side = normalize(cross(forward, vec3(0.13, 0.2, 1.0)));
  vec3 n = side * position.x + cross(forward, side) * position.z;
  vProgress = t;
  vFacing = abs(normalize(mat3(viewMatrix) * n).z);
  gl_Position = projectionMatrix * viewMatrix * vec4(getPoint(t) + n * uRadius, 1.0);
}
