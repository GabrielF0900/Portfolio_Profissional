/* luz do por do Sol, do ceu e da entrada do predio. Cor maior que 1 e peca que emite luz. */
vec3 lightAtDusk(vec3 color, vec3 N, vec3 world) {
  vec3 a = min(color, 1.0);
  float sun = max(dot(N, normalize(vec3(-0.72, 0.3, -0.42))), 0.0);
  vec3 z = a * (mix(vec3(0.06, 0.07, 0.12), vec3(0.22, 0.32, 0.6), N.y * 0.5 + 0.5) +
    vec3(1.1, 0.5, 0.24) * sun * 0.72);
  float entrance =
    exp(-max(world.z - 14.0, 0.0) * 0.1) * exp(-abs(world.x) * 0.1) * step(13.5, world.z);
  z += a * vec3(0.35, 0.66, 1.0) * entrance *
    (0.42 + 0.75 * max(-N.z, 0.0) + 0.45 * max(N.y, 0.0));
  return z + max(color - 1.0, 0.0) * 1.25;
}
