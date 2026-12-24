uniform vec3 uSunDirection, uCameraPosition;
uniform float uOpacity, uPixelScale;
varying float k;
void main() {
  vec3 t,
    p = orbitPoint(position, t);
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
  float d = distance(p, uCameraPosition);
  float s = smoothstep(-0.35, 0.15, dot(normalize(p), uSunDirection));
  float gl = pow(0.5 + 0.5 * sin(uTime * 0.9 + position.x * 31.0 + position.y * 17.0), 14.0);
  k = uOpacity * (0.26 + 0.44 * s + gl * 0.9);
  gl_PointSize = uPixelScale * (1.5 + 2.2 / d + gl * 1.6);
}
