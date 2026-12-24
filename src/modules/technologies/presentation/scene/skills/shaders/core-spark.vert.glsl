uniform float uTime, uSeed;
varying float vProgress;
void main() {
  vProgress = uv.x;
  float freedom = sin(vProgress * 3.1416);
  vec3 jitter = vec3(
    sin(vProgress * 31.0 + uTime * 23.0 + uSeed),
    sin(vProgress * 27.0 - uTime * 19.0 + uSeed * 2.0),
    sin(vProgress * 23.0 + uTime * 21.0)
  );
  gl_Position =
    projectionMatrix * modelViewMatrix * vec4(position + jitter * 0.02 * freedom, 1.0);
}
