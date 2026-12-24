attribute vec3 aTraits;
uniform float uTime, uCityLights, uDawn, uPixelScale;
varying vec4 vColor;
void main() {
  float a = smoothstep(aTraits.y * 0.8, aTraits.y * 0.8 + 0.2, uCityLights);
  vColor = vec4(
    aTraits.x < 0.72
      ? mix(vec3(1.0, 0.55, 0.22), vec3(1.0, 0.8, 0.52), aTraits.z)
      : mix(vec3(0.72, 0.86, 1.0), vec3(1.0), aTraits.z),
    a *
      (0.35 + 0.65 * aTraits.z) *
      (0.82 + 0.18 * sin(uTime * (1.0 + aTraits.x * 3.0) + aTraits.z * 40.0)) *
      (1.0 - uDawn * 0.6)
  );
  gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
  gl_PointSize = uPixelScale * (1.7 + 3.4 * pow(aTraits.z, 5.0));
}
