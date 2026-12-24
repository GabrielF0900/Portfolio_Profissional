attribute float aCardIndex;
uniform float uTime, uFormation, uPixelScale;
varying vec4 vColor;
void main() {
  float t = fract(uTime * 0.16 - aCardIndex / 3.0) * 3.2,
    x = (aCardIndex - 1.0) * 0.8,
    e = t * t * (3.0 - 2.0 * t);
  vec3 p = vec3(mix(x * 0.55, x, e), mix(-0.17, -0.545, t), 0.26);
  vColor = vec4(
    1.0,
    0.8,
    0.52,
    step(t, 1.0) * sin(3.14159 * min(t, 1.0)) * smoothstep(0.7, 1.0, uFormation)
  );
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = uPixelScale * 30.0;
}
