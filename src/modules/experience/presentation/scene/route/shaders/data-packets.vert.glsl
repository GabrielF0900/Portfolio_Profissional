uniform float uTime, uPixelScale, uOpacity;
varying vec4 vColor;
void main() {
  vec3 k = position;
  float t = fract(k.x + uTime * (0.01 + 0.022 * k.y)),
    a = k.z * 6.283 + uTime * (k.y - 0.5) * 3.0,
    R = 0.0016 + 0.0092 * k.z * k.y;
  vec3 p = sampleCurve(t, 0) + (sampleCurve(t, 1) * cos(a) + sampleCurve(t, 2) * sin(a)) * R;
  vec4 m = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * m;
  float q = step(0.8, k.z);
  vColor = vec4(
    mix(vec3(0.45, 0.78, 1.0), vec3(1.0, 0.68, 0.34), q),
    getRouteVisibility(t) * uOpacity * (0.45 + 0.55 * sin(uTime * 3.0 + k.x * 90.0))
  );
  gl_PointSize = uPixelScale * clamp((1.6 + 2.4 * k.y * k.y) * 0.85 / -m.z, 2.0, 15.0);
}
