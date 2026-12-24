varying vec3 vNormal, vWorld;
varying vec2 vUv;
uniform vec3 uSunDirection, uCameraPosition;
uniform float uOpacity, uFill;
/* Sol sem atmosfera, com a sombra da Terra, e a luz azul que o planeta devolve */
struct StationLight {
  vec3 normal, view, up;
  float sun, day;
  vec3 earthshine;
};
StationLight getStationLight() {
  StationLight light;
  light.normal = normalize(vNormal);
  light.view = normalize(uCameraPosition - vWorld);
  light.up = normalize(vWorld);
  float height = dot(light.up, uSunDirection);
  light.sun = smoothstep(-0.42, -0.33, height);
  light.day = smoothstep(-0.25, 0.4, height);
  light.earthshine =
    vec3(0.2, 0.36, 0.62) * (0.5 - 0.5 * dot(light.normal, light.up)) * light.day + vec3(0.035, 0.05, 0.09);
  light.earthshine += vec3(0.62, 0.66, 0.74) * uFill;
  return light;
}
vec3 finish(vec3 c) {
  c = 1.0 - exp(-c * 1.55);
  c = max(mix(vec3(dot(c, vec3(0.3, 0.59, 0.11))), c, 1.12), 0.0);
  return pow(c, vec3(0.62));
}
