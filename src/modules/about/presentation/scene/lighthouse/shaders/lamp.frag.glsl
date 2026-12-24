varying vec3 vNormal;
uniform float uCityLights;
void main() {
  gl_FragColor = vec4(
    mix(
      vec3(0.12, 0.12, 0.14),
      vec3(1.0, 0.9, 0.66) * (0.75 + 0.35 * max(vNormal.z, 0.0)),
      uCityLights
    ),
    1.0
  );
}
