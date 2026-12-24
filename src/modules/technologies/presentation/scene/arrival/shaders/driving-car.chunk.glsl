/* carros que cruzam a frente do terreno, metade em cada sentido */
void moveInstance(inout vec3 world, float seed) {
  float speed = seed > 0.5 ? 4.6 : 3.9;
  float x = mod(seed * 108.0 + uTime * speed, 108.0) - 54.0;
  world.x += seed > 0.5 ? -x : x;
}
