attribute float aRandom;
uniform float uTime, uFormation, uPixelScale;
varying vec4 vColor;
void main() {
  float a = uTime * 0.05 * (0.4 + aRandom);
  mat2 m = mat2(cos(a), sin(a), -sin(a), cos(a));
  vec3 p = vec3(m * position.xy, position.z);
  vColor = vec4(
    mix(vec3(0.3, 0.55, 1.0), vec3(1.0), aRandom),
    smoothstep(aRandom * 0.6, aRandom * 0.6 + 0.3, uFormation) * (0.25 + 0.5 * aRandom)
  );
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = uPixelScale * (2.0 + 4.0 * aRandom * aRandom);
}
