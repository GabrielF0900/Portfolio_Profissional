uniform vec3 uStart, uEnd;
uniform float uProgress, uAspect;
varying vec2 q;
varying float x;
void main() {
  x = min(uProgress, 1.0) * (1.0 - pow(position.x, 1.5));
  q = vec2(position.x, position.y);
  vec4 a = projectionMatrix * viewMatrix * vec4(mix(uStart, uEnd, x), 1.0),
    b = projectionMatrix * viewMatrix * vec4(mix(uStart, uEnd, x + 0.01), 1.0);
  vec2 d = normalize((b.xy / b.w - a.xy / a.w) * vec2(uAspect, 1.0) + 1e-7),
    n = vec2(-d.y, d.x);
  a.xy += n * position.y * 0.014 * a.w / vec2(uAspect, 1.0);
  gl_Position = a;
}
