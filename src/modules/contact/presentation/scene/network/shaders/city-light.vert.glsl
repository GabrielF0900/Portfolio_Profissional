attribute float aCity;
uniform float uTime, uProgress, uPixelScale;
varying float vOpacity, vIsHome;
void main() {
  vIsHome = step(aCity, 0.5);
  float arrival = smoothstep(0.1 + 0.02 * aCity, 0.5 + 0.02 * aCity, uProgress);
  vOpacity = mix(arrival, smoothstep(0.0, 0.25, uProgress) * 1.3, vIsHome);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = uPixelScale * mix(26.0 + 4.0 * sin(uTime * 1.4 + aCity * 2.0), 58.0, vIsHome);
}
