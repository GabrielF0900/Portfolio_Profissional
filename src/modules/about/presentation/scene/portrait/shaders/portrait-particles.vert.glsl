attribute vec3 aColor;
attribute vec4 aRandom;
uniform float uTime, uFormation, uPixelScale;
varying vec4 vColor;
void main() {
  float a = smoothstep(0.0, 1.0, (uFormation * 1.25 - aRandom.w * 0.42 - aRandom.x * 0.24) / 0.5);
  vec3 q = position;
  float g = aRandom.y * 6.283 + uTime * 0.35 + (1.0 - a) * 4.0;
  float r = (1.0 - a) * (1.2 + aRandom.z * 3.6);
  q =
    mix(vec3(position.x * 0.6, -0.15 + aRandom.x * 0.5, position.z), q, a) +
    vec3(cos(g) * r, (1.0 - a) * sin(a * 3.14) * 1.1, sin(g) * r * 0.7);
  float ba = smoothstep(0.3, 0.0, aRandom.w) * smoothstep(0.75, 1.0, uFormation);
  float so = fract(aRandom.x + uTime * 0.05 * (0.4 + aRandom.z));
  q +=
    ba * vec3(sin(uTime * 0.6 + aRandom.y * 30.0) * 0.22, so * 1.3 - 0.15, 0.25 + aRandom.z * 0.5);
  float arrival = smoothstep(0.78, 1.0, uFormation);
  float al = mix(
    0.95 * smoothstep(0.0, 0.12, uFormation),
    ba * (1.0 - so) * sin(so * 3.14) * 1.1,
    arrival
  );
  vColor = vec4(
    mix(vec3(0.45, 0.72, 1.0), aColor * 1.5 + 0.05, smoothstep(0.0, 1.0, a * 1.4 - 0.3)) +
      ba * arrival * vec3(0.18, 0.34, 0.6),
    al
  );
  vec4 m = modelViewMatrix * vec4(q, 1.0);
  gl_Position = projectionMatrix * m;
  gl_PointSize = uPixelScale * (1.5 + aRandom.z * 1.7);
  if (al < 0.004) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}
