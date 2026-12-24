attribute float aSeed;
varying vec2 vPoint;
varying vec3 vWorldPosition;
varying float vSeed;
void main() {
  vPoint = position.xz;
  vSeed = aSeed;
  vec4 world = instanceMatrix * vec4(position, 1.0);
  vWorldPosition = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}
