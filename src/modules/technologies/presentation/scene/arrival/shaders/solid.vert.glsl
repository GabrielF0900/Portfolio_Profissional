attribute vec3 aColor;
varying vec3 vColor, vNormal, vWorldPosition;
#ifdef USE_INSTANCING
attribute float aSeed;
#endif
void main() {
  vColor = aColor;
  vec4 world = vec4(position, 1.0);
  vNormal = normal;
#ifdef USE_INSTANCING
  world = instanceMatrix * world;
  vNormal = normalize(mat3(instanceMatrix) * normal);
  moveInstance(world.xyz, aSeed);
#endif
  vWorldPosition = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}
