varying vec4 c;
uniform float uPixelScale;
void main() {
  float z = position.z,
    t = fract(position.x + uTime * (0.018 + 0.05 * z)),
    k = (position.y - 0.5) * 1.5,
    env,
    a;
  vec3 p = spiralPoint(t, k * 0.7, env, a);
  float so = step(0.72, fract(z * 7.3));
  p +=
    so *
    vec3(sin(z * 90.0 + uTime * 0.5), cos(z * 70.0 + uTime * 0.6), sin(z * 50.0 - uTime * 0.4)) *
    (0.05 + 0.2 * fract(z * 13.0)) *
    (1.0 + uVoice);
  float ap = smoothstep(t, t + 0.2, uGrowth * 1.25);
  float ci = 0.5 + 0.5 * sin(uTime * (2.0 + 5.0 * z) + z * 60.0);
  c = vec4(
    mix(spiralColor(t, k), vec3(1.0), 0.35),
    env * ap * uOpacity * (0.25 + 0.75 * ci * ci) * (0.7 + uVoice)
  );
  gl_Position = projectionMatrix * vec4(uCenter + p * uRadius * (1.0 + uVoice * 0.06), 1.0);
  gl_PointSize = uPixelScale * (1.6 + 3.2 * pow(fract(z * 3.7), 4.0)) * (0.55 + uRadius * 0.55);
}
