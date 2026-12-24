uniform vec3 uOrigin;
uniform float uElapsed, uPixelScale;
varying float vOpacity;
void main() {
  float t = max(uElapsed - position.x * 0.7, 0.0),
    h = 5.2 * (1.0 - exp(-t * 2.6)) * (0.35 + 0.65 * position.y) - t * t * 0.35;
  vec3 w =
    uOrigin +
    vec3(
      (position.z - 0.5) * (0.35 + h * 0.34) + t * 0.5,
      max(h, 0.1),
      (position.x - 0.5) * (0.3 + h * 0.2)
    );
  vOpacity = step(position.x * 0.7, uElapsed) * exp(-t * 1.1) * 0.34;
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
  gl_PointSize = min(uPixelScale * (420.0 + 900.0 * t) / gl_Position.w, 70.0 * uPixelScale);
}
