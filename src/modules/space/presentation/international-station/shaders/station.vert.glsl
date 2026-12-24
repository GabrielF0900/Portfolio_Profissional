varying vec3 vNormal, vWorld;
varying vec2 vUv;
#ifdef HAS_COLOR
attribute vec3 aColor;
varying vec3 vColor;
#endif
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  vNormal = mat3(modelMatrix) * normal;
  vUv = uv;
  #ifdef HAS_COLOR
  vColor = aColor;
  #endif
  gl_Position = projectionMatrix * viewMatrix * world;
}
