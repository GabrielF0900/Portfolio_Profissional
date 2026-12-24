varying vec3 vWorldPosition;
void main() {
  vec3 c =
    skyColor(
      normalize(
        vec3(vWorldPosition.x - uCameraPosition.x, 0.01, vWorldPosition.z - uCameraPosition.z)
      )
    ) *
      0.55 +
    vec3(0.004, 0.008, 0.016);
  c += vec3(1.0, 0.5, 0.2) * exp(-max(vWorldPosition.y, 0.0) * 1.1) * 0.1 * uCityLights;
  gl_FragColor = vec4(toneMap(c), 1.0);
}
