/* centro e metade do tamanho de cada rede */
uniform vec4 uNetworks[NETWORK_COUNT];
uniform vec3 uNetworkColors[NETWORK_COUNT];
vec3 getNetworkLight(vec2 p) {
  vec3 light = vec3(0.0);
  for (int i = 0; i < NETWORK_COUNT; i++) {
    float q = getRoundedBoxDistance(p - uNetworks[i].xy, uNetworks[i].zw, 0.07);
    float dashes = 0.55 + 0.45 * step(0.35, fract((p.x + p.y) * 9.0 - uTime * 0.25));
    light +=
      uNetworkColors[i] * (smoothstep(0.0, -0.01, q) * 0.055 + exp(-abs(q) * 230.0) * dashes);
  }
  return light;
}
