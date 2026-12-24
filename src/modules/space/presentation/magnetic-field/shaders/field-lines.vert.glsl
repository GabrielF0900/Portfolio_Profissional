attribute vec2 aLineShape;
uniform vec3 uSunAxis, uFieldAxis, uViewAxis;
uniform float uImpact, uAspect, uViewportHeight, uPixelScale;
varying vec4 vLine;
vec3 fieldLinePoint(float t) {
  float L = aLineShape.x,
    t0 = asin(sqrt(1.0 / L)),
    w = mix(t0, 3.14159 - t0, t),
    s = sin(w),
    r = L * s * s;
  vec3 X = normalize(uSunAxis - uFieldAxis * dot(uSunAxis, uFieldAxis));
  vec3 q = r * (s * (cos(aLineShape.y) * X + sin(aLineShape.y) * uViewAxis) + cos(w) * uFieldAxis);
  float d = dot(q, uSunAxis);
  q += uSunAxis * (d > 0.0 ? -d * (1.0 - 1.0 / r) * (0.46 + 0.16 * uImpact) : d * (r - 1.0) * 0.16);
  return q;
}
void main() {
  float t = position.x;
  vec3 q = fieldLinePoint(t);
  vec4 A = projectionMatrix * viewMatrix * vec4(q, 1.0),
    B = projectionMatrix * viewMatrix * vec4(fieldLinePoint(t + 0.012), 1.0);
  vec2 d = B.xy / B.w - A.xy / A.w;
  d.x *= uAspect;
  d = normalize(d + vec2(1e-6));
  vec2 n = vec2(-d.y / uAspect, d.x);
  A.xy += n * position.y * A.w * (2.6 * uPixelScale / uViewportHeight);
  gl_Position = A;
  float dia = dot(q, uSunAxis);
  vLine = vec4(
    t,
    position.y,
    position.z,
    smoothstep(-2.05, -1.1, dia) *
      (0.62 + 0.38 * smoothstep(-0.6, 0.9, dia)) *
      (1.0 - 0.45 * smoothstep(0.0, 1.2, dot(q, uViewAxis)))
  );
}
