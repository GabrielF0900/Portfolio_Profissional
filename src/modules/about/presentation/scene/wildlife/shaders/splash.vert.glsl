attribute float aDelay;
uniform vec3 uOrigin;
uniform float uElapsed, uStrength, uPixelScale, uHeight;
varying float vOpacity;
void main() {
  float an = position.x * 6.283,
    v = 0.35 + position.y,
    t = max(uElapsed - aDelay * 0.12, 0.0),
    s = sqrt(uStrength);
  vec3 w =
    uOrigin +
    vec3(
      cos(an) * v * 1.5 * uStrength * (1.0 - exp(-t * 1.6 / s)),
      (1.6 + 3.0 * position.z * uHeight) * s * 2.0 * t * 0.62 - 0.5 * 9.8 * t * t * 0.62,
      sin(an) * v * 1.1 * uStrength * (1.0 - exp(-t * 1.6 / s))
    );
  w.y = max(w.y, 0.04);
  vOpacity = step(aDelay * 0.12, uElapsed) * exp(-t * 1.35 / s) * (0.35 + 0.5 * position.z);
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
  gl_PointSize = min(
    uPixelScale *
      (26.0 + 60.0 * aDelay * aDelay) *
      (1.0 + t * 1.6) *
      uStrength *
      2.2 /
      gl_Position.w,
    60.0 * uPixelScale
  );
}
