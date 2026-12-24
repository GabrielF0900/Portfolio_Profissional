varying vec3 vColor;
void main() {
  StationLight light = getStationLight();
  float diffuse = max(dot(light.normal, uSunDirection), 0.0) * light.sun;
  vec3 h = normalize(uSunDirection + light.view);
  float shine = pow(max(dot(light.normal, h), 0.0), 46.0) * light.sun;
  float edge = pow(1.0 - abs(dot(light.normal, light.view)), 3.0);
  float glow = max(max(vColor.r, vColor.g), vColor.b) - 1.0;
  vec3 c = vColor * (light.earthshine + vec3(1.0, 0.95, 0.86) * diffuse * 1.5);
  c += vec3(1.0, 0.94, 0.82) * shine * 0.55 + vec3(0.2, 0.36, 0.7) * edge * 0.22 * light.day;
  if (glow > 0.0) c = vColor * 1.1;
  gl_FragColor = vec4(finish(c), uOpacity);
}
