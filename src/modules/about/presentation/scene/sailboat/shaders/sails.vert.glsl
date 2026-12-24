attribute vec2 aSailUv;
attribute float aIsJib;
uniform float uTime;
varying vec2 vSailUv;
varying vec3 vWorldPosition;
varying float vIsJib;
void main() {
  vSailUv = aSailUv;
  vIsJib = aIsJib;
  vec3 a = position;
  float b = sin(3.14159 * aSailUv.x) * sin(3.14159 * min(1.0, aSailUv.y * 0.85 + 0.08));
  a.z +=
    b * (0.44 + 0.05 * sin(uTime * 1.1)) +
    0.022 *
      sin(aSailUv.x * 13.0 - uTime * 4.2 + aSailUv.y * 5.0) *
      aSailUv.x *
      (1.0 - aIsJib * 0.4);
  vWorldPosition = (modelMatrix * vec4(a, 1.0)).xyz;
  gl_Position = projectionMatrix * viewMatrix * vec4(vWorldPosition, 1.0);
}
