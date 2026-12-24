varying float vHeight;
uniform float uTime;
void main() {
  vec3 n,
    w = bendBody(position, normal, n);
  vHeight = w.y;
  w.y = 0.03 - max(w.y, -0.02) * 0.25;
  w.x += sin(vHeight * 7.0 + uTime * 2.6) * 0.05;
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
  gl_Position.z -= 0.002 * gl_Position.w;
}
