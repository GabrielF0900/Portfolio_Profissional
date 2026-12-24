varying vec3 vNormal, vViewPosition;
varying float vProgress;
uniform float uCityLights, uDawn;
void main() {
  float f = pow(abs(dot(normalize(vNormal), normalize(-vViewPosition))), 1.7);
  float a =
    f * pow(1.0 - vProgress, 1.9) * exp(-vProgress * 2.4) * 0.3 * uCityLights * (1.0 - uDawn * 0.8);
  gl_FragColor = vec4(vec3(1.0, 0.86, 0.6) * a, 1.0);
}
