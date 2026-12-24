attribute vec2 aGuide;
uniform float uTime, uOpacity, uPixelScale, uActiveArea;
varying vec4 vColor;
void main() {
  float on = smoothstep(aGuide.x * 0.55 + 0.35, aGuide.x * 0.55 + 0.45, uOpacity),
    d = abs(mod(aGuide.y - uActiveArea + 3.0, 6.0) - 3.0);
  float f = exp(-d * d * 5.0),
    b = pow(0.5 + 0.5 * sin(uTime * 1.6 + aGuide.x * 150.0), 6.0);
  vColor = vec4(
    mix(vec3(0.45, 0.78, 1.0), vec3(1.0, 0.7, 0.36), f),
    on * (0.55 + 0.6 * f + 0.55 * b)
  );
  vec3 p = position;
  p.z += f * (0.03 + 0.014 * sin(uTime * 2.2 + aGuide.x * 70.0));
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = uPixelScale * (17.0 + 12.0 * f + 7.0 * b);
}
