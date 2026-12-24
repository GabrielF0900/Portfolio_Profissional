attribute float aRandom;
varying float vFixed;
varying float vOpacity;
void main() {
  float d = uScan - position.x;
  vFixed = smoothstep(0.0, 0.25, d);
  vOpacity = smoothstep(0.7, 1.0, uFormation) * (0.65 + 0.35 * sin(uTime * 3.0 + aRandom * 30.0));
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = uPixelScale * (34.0 + 26.0 * exp(-d * d * 60.0));
}
