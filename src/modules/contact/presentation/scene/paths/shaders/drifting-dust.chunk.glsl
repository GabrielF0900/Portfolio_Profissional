/* graos de luz que passeiam devagar atras dos objetos */
void moveGrain(vec3 k, inout vec3 p, inout float o) {
  float w = k.x * 6.283 + uTime * (0.03 + 0.04 * k.y);
  p = vec3(cos(w) * (1.0 + 0.5 * k.z), sin(w * 1.3 + k.y * 6.0), sin(w) * 0.4 - 0.65);
  o = 0.2 + 0.8 * pow(0.5 + 0.5 * sin(uTime * 1.5 + k.x * 70.0), 4.0);
}
