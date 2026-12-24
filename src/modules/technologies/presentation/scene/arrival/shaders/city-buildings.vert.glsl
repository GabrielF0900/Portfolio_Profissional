attribute float aSeed;
varying vec3 vWorldPosition, vNormal;
varying float vSeed, vHeight, vTop;
void main() {
  vSeed = aSeed;
  vNormal = normal;
  vHeight = position.y;
  vec4 world = instanceMatrix * vec4(position, 1.0);
  vWorldPosition = world.xyz;
  vTop = instanceMatrix[1].y + instanceMatrix[3].y;
  gl_Position = projectionMatrix * viewMatrix * world;
}
