uniform vec3 uStart, uEnd;
uniform float uAspect, uPixelScale;
varying vec4 c;
void main() {
  float r = position.z,
    s = step(0.001, position.x),
    n = smoothstep(0.55, 0.85, uProgress),
    x = clamp(uProgress - position.x * n * s, 0.0, 1.0);
  vec4 a = projectionMatrix * viewMatrix * vec4(mix(uStart, uEnd, x), 1.0);
  a.xy += vec2(0.3, 1.0) * position.y * 0.012 * n * s * a.w * (uProgress - 0.5);
  gl_Position = a;
  float l = burnCurve(min(x, 0.985));
  c = vec4(
    mix(vec3(0.86, 1.0, 0.95), vec3(1.0, 0.66, 0.3), s),
    uBrightness * l * mix(1.0, n * (0.3 + 0.5 * r), s) * (1.0 - smoothstep(0.97, 1.03, uProgress))
  );
  gl_PointSize = uPixelScale * mix(58.0, 5.0 + 5.0 * r, s);
}
