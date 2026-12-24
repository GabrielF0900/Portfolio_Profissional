/* so a copa balanca, e de leve */
void moveInstance(inout vec3 world, float seed) {
  world.x += sin(uTime * 0.9 + seed * 20.0) * 0.05 * max(world.y - 2.0, 0.0);
}
