attribute vec2 aFiber;
varying vec4 vColor;
void main() {
  float a = position.x + 0.02 * sin(uTime * 0.6 + aFiber.x * 30.0),
    R = mix(uPupil + 0.006, 0.43, position.y);
  vec2 p = vec2(cos(a), sin(a)) * R + uGaze;
  float o = smoothstep(aFiber.x * 0.5 + 0.25, aFiber.x * 0.5 + 0.5, uFormation);
  vec3 x = mix(vec3(1.0, 0.72, 0.36), vec3(0.26, 0.82, 1.0), smoothstep(0.04, 0.42, position.y));
  x = mix(x, vec3(0.34, 0.42, 1.0), smoothstep(0.6, 1.0, position.y));
  float pu = pow(0.5 + 0.5 * sin(position.y * 7.0 - uTime * 2.4 + aFiber.x * 50.0), 8.0);
  vColor = vec4(
    x * (0.3 + 0.9 * pu * step(0.55, aFiber.x)),
    o * insideEye(p) * (0.35 + 0.65 * aFiber.x)
  );
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 0.03, 1.0);
}
