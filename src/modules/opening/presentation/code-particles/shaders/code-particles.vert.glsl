attribute vec3 aCodePosition, aNamePosition;
attribute float aSurfaceKind;
attribute vec4 aRandom;
uniform float uCodeReveal,
  uNameProgress,
  uPlanetProgress,
  uTime,
  uPixelScale,
  uVisibility,
  uPlanetPointScale,
  uVerticalShift,
  uInverseAspect,
  uNameSharpness;
uniform vec3 uScreenPlane, uSunDirection, uCameraPosition;
varying vec4 vColor;
float smootherStep(float x) {
  x = clamp(x, 0.0, 1.0);
  return x * x * x * (x * (x * 6.0 - 15.0) + 10.0);
}
void main() {
  float li = (1.0 - aCodePosition.y) * 0.5;
  float ap = smoothstep(
    li * 0.75 + (aCodePosition.x * uInverseAspect + 1.0) * 0.05,
    li * 0.75 + (aCodePosition.x * uInverseAspect + 1.0) * 0.05 + 0.06,
    uCodeReveal * 1.15
  );
  float b = smootherStep((uNameProgress - aRandom.x * 0.42) / 0.58),
    k = smootherStep((uPlanetProgress - aRandom.y * 0.46) / 0.54);
  vec2 q = mix(aCodePosition.xy, aNamePosition.xy, b);
  float an = sin(b * 3.14159);
  q +=
    vec2(sin(aRandom.z * 40.0 + q.y * 5.0 + uTime), cos(aRandom.w * 40.0 + q.x * 5.0 - uTime)) *
    0.09 *
    an;
  vec3 v = vec3(q * uScreenPlane.x, -uScreenPlane.z);
  v.z += an * (aRandom.z - 0.5) * 1.4;
  vec3 pl = position;
  vec4 w = viewMatrix * vec4(pl, 1.0);
  float e = sin(k * 3.14159);
  vec3 m = mix(v, w.xyz, k);
  float a = aRandom.z * 6.283 + k * 5.0 + uTime * 0.15;
  float g = e * (1.1 + aRandom.w * 2.6);
  m.y += 0.0;
  m.xy = mat2(cos(g), sin(g), -sin(g), cos(g)) * m.xy;
  float ra = e * (0.15 + pow(aRandom.w, 1.6) * 2.0);
  m += vec3(cos(a + g) * ra, sin(a + g) * ra * 0.5, (aRandom.w - 0.5) * 1.6 * e);
  vec4 P = projectionMatrix * vec4(m, 1.0);
  P.x += uScreenPlane.y * P.w * (1.0 - k);
  P.y += uVerticalShift * P.w * (1.0 - k);
  gl_Position = P;
  float s = dot(pl, uSunDirection),
    noite = 1.0 - smoothstep(-0.14, 0.08, s),
    fr = dot(normalize(uCameraPosition - pl), pl);
  float luz = step(0.5, aSurfaceKind);
  float corpo = mix(
    luz > 0.5
      ? 1.0
      : aSurfaceKind < -0.5
        ? 0.22
        : 0.6,
    luz * noite * (0.55 + 0.45 * sin(uTime * (0.6 + aRandom.x) + aRandom.y * 30.0) * 0.4),
    uVisibility
  );
  float al = mix(ap * 0.9 * (1.0 - uNameSharpness), corpo * smoothstep(-0.02, 0.25, fr), k);
  al = mix(al, 0.75, e * 0.35);
  vec3 co = mix(vec3(0.62, 0.79, 1.0), vec3(1.0), b);
  co = mix(co, vec3(1.0, 0.62, 0.28), step(0.93, aRandom.w) * (1.0 - k));
  vec3 cp =
    luz > 0.5
      ? mix(
        aRandom.w < 0.3
          ? vec3(1.0, 0.6, 0.28)
          : vec3(0.55, 0.76, 1.0),
        mix(vec3(1.0, 0.56, 0.2), vec3(1.0, 0.86, 0.62), aRandom.x),
        smoothstep(0.6, 1.0, k)
      )
      : mix(vec3(0.12, 0.34, 0.95), vec3(0.5, 0.76, 1.0), aRandom.x);
  vColor = vec4(mix(co, cp, smoothstep(0.1, 0.7, k)), al);
  float tam =
    mix(mix(1.35, 1.5, b), (luz > 0.5 ? 1.25 + aRandom.x * 0.9 : 1.35) * uPlanetPointScale, k) +
    e * 0.7;
  gl_PointSize = max(1.0, tam * uPixelScale);
  if (al < 0.004) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}
