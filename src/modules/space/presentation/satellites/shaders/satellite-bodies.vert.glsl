attribute vec3 aOrbit;
attribute float aIsSolarPanel;
uniform vec3 uCameraPosition;
varying vec3 n, w;
varying vec2 u;
varying float k;
void main() {
  vec3 t,
    p = orbitPoint(aOrbit, t);
  vec3 y = normalize(p),
    z = normalize(cross(t, y));
  mat3 b = mat3(t, y, z);
  float e = 0.0135 * clamp(distance(p, uCameraPosition) / 1.7, 0.55, 1.35);
  w = p + b * position * e;
  n = b * normal;
  u = uv;
  k = aIsSolarPanel;
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}
