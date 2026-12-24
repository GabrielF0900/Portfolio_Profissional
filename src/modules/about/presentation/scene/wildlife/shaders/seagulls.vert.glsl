attribute vec4 aTraits;
uniform float uTime, uDawn;
uniform vec3 uCenter, uRight;
varying float vOpacity;
void main() {
  float t = uTime * (0.05 + 0.02 * aTraits.x) + aTraits.y * 6.283 + aTraits.w * 0.4;
  vec3 fw = vec3(-uRight.z, 0.0, uRight.x);
  float R = 5.0 + aTraits.x * 8.0;
  vec3 c =
    uCenter +
    uRight * cos(t) * R +
    fw * sin(t) * R * 0.6 +
    vec3(0.0, 4.4 + aTraits.y * 3.4 + sin(uTime * 0.4 + aTraits.w) * 0.3, 0.0);
  vec3 d = normalize(uRight * -sin(t) * 1.0 + fw * cos(t) * 0.6),
    s = normalize(cross(d, vec3(0.0, 1.0, 0.0)));
  float pl = smoothstep(-0.2, 0.6, sin(uTime * 0.35 + aTraits.w * 2.1));
  float f = sin(uTime * (4.6 + aTraits.x * 1.4) + aTraits.w) * pl;
  float h =
    position.y < 0.5
      ? 0.0
      : position.y < 1.5
        ? 0.2 * f + 0.1
        : 0.42 * f * 1.05 + 0.05 - 0.1 * (1.0 - pl);
  vec3 w = c + (s * position.x + d * position.z * 1.6 + vec3(0.0, h, 0.0)) * 0.36 * aTraits.z;
  vOpacity = uDawn;
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}
