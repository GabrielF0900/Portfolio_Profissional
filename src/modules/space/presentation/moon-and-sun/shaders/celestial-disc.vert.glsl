varying vec2 q;
uniform vec2 uCenter;
uniform float uRadius, uAspect;
void main() {
  q = position.xy * GLOW_EXTENT;
  gl_Position = vec4(
    uCenter + position.xy * uRadius * GLOW_EXTENT * vec2(1.0 / uAspect, 1.0),
    0.9999,
    1.0
  );
}
