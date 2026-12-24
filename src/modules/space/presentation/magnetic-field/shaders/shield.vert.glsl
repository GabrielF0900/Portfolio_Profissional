uniform vec3 uSunAxis, uViewAxis;
uniform float uImpact;
varying vec3 n, e;
varying vec2 v;
void main() {
  vec3 Y = cross(uViewAxis, uSunAxis);
  float r = position.x,
    o = position.y,
    N = NOSE_DISTANCE - 0.07 * uImpact;
  vec3 d = cos(o) * Y + sin(o) * uViewAxis;
  vec3 q = uSunAxis * (N - r * r / SHIELD_CURVATURE) + d * r;
  n = normalize(uSunAxis + d * r * 2.0 / SHIELD_CURVATURE);
  e = cameraPosition - q;
  v = vec2(r, o);
  gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.0);
}
