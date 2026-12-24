attribute vec4 aOrbit, aMotion;
attribute vec2 aLook;
attribute vec3 aScatter;
uniform float uOpacity, uPixelScale;
uniform vec3 uViewerPosition;
varying vec4 k;
void main() {
  float nu = 1.0 - position.y,
    s = position.y > 0.5 ? fract(position.x + uTime * 0.05 * (0.5 + position.z)) : 0.0;
  vec3 p = orbitPoint(aOrbit, aMotion, s * 0.95) + aScatter * (0.004 + 0.075 * s) * aLook.y;
  float d = distance(p, uViewerPosition);
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
  float f = aLook.x * uOpacity * smoothstep(0.45, 1.1, d) * smoothstep(7.5, 4.5, d);
  k = vec4(
    mix(
      mix(vec3(1.0, 0.86, 0.66), vec3(0.6, 0.82, 1.0), step(0.6, position.z)),
      vec3(0.86, 0.95, 1.0),
      nu
    ),
    f *
      mix(
        pow(1.0 - s, 1.5) * (0.5 + 0.5 * sin(uTime * 6.0 * position.z + position.x * 80.0)),
        1.0,
        nu
      )
  );
  gl_PointSize =
    nu > 0.5
      ? uPixelScale * 150.0 * aLook.y / d
      : max(1.0, uPixelScale * (2.4 + 3.0 * position.z) / d * 1.5);
}
