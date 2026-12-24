attribute float aSeed;
varying vec3 vWorldPosition, vNormal, vObjectPosition;
varying float vSeed;
void main() {
  vSeed = aSeed;
  vObjectPosition = position;
  vNormal = mat3(instanceMatrix) * normal;
  vec4 world = instanceMatrix * vec4(position, 1.0);
  vWorldPosition = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}
