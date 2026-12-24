uniform float uTime, uOpacity, uPixelScale;
varying float vOpacity;
void main() {
  /* faiscas douradas que sobem em volta das folhas */
  float l = fract(position.z + uTime * (0.05 + 0.06 * position.y)),
    side = position.x - 0.5;
  vec3 p = vec3(
    side * 5.6 + sin(uTime * 0.8 + position.y * 20.0) * 0.16,
    mix(-3.0, 3.0, l),
    (position.y - 0.4) * 1.8
  );
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = uPixelScale * (3.0 + 7.0 * position.y * position.y);
  vOpacity =
    uOpacity *
    smoothstep(0.0, 0.15, l) *
    (1.0 - l) *
    (0.45 + 0.55 * sin(uTime * 3.0 + position.x * 60.0));
}
