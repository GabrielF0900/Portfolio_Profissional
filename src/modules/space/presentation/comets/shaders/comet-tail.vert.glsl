attribute vec4 aOrbit, aMotion;
attribute vec2 aLook;
uniform float uOpacity, uAspect;
uniform vec3 uViewerPosition;
varying vec4 v;
varying float b;
void main() {
  float s = position.x,
    tp = position.z;
  vec3 p = orbitPoint(aOrbit, aMotion, s * (tp > 0.5 ? 0.72 : 1.0)),
    q = orbitPoint(aOrbit, aMotion, s * (tp > 0.5 ? 0.72 : 1.0) + 0.012);
  vec4 P = projectionMatrix * viewMatrix * vec4(p, 1.0),
    R = projectionMatrix * viewMatrix * vec4(q, 1.0);
  vec2 d = normalize((R.xy / R.w - P.xy / P.w) * vec2(uAspect, 1.0) + 1e-6),
    n = vec2(-d.y, d.x);
  float w = (tp > 0.5 ? 0.007 + 0.02 * s : 0.01 + 0.085 * pow(s, 0.8)) * aLook.y;
  float ab = (tp > 0.5 ? -0.1 : 0.035) * s * s;
  P.xy += n * (position.y * w + ab) * projectionMatrix[1][1] / vec2(uAspect, 1.0);
  gl_Position = P;
  v = vec4(s, position.y, tp, aOrbit.x * 7.0);
  b =
    aLook.x *
    uOpacity *
    smoothstep(0.45, 1.1, distance(p, uViewerPosition)) *
    smoothstep(7.5, 4.5, distance(p, uViewerPosition));
}
