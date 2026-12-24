varying vec4 vShape;
varying vec3 vColor;
uniform float uIntensity;
void main() {
  vec2 u = (gl_PointCoord - 0.5) * 2.0;
  vec3 f;
  if (vShape.w > 1.5) {
    float d = length(u);
    f =
      vColor *
      (exp(-d * d * 150.0) * 1.5 +
        exp(-d * 7.0) * 0.22 +
        (exp(-abs(u.x) * 70.0) * exp(-abs(u.y) * 5.0) +
          exp(-abs(u.y) * 70.0) * exp(-abs(u.x) * 5.0)) *
          0.5);
    f += exp(-d * d * 320.0);
  } else {
    float s = sin(vShape.y),
      co = cos(vShape.y);
    u = mat2(co, s, -s, co) * u;
    u.y /= vShape.z;
    float d = length(u),
      angle = atan(u.y, u.x);
    float b =
      vShape.w < 0.5
        ? 0.35 + 0.9 * pow(0.5 + 0.5 * cos(2.0 * angle - log(d + 0.03) * 5.2), 1.6)
        : 0.9;
    f =
      mix(vColor, vec3(0.5, 0.68, 1.0), smoothstep(0.1, 0.7, d) * (vShape.w < 0.5 ? 0.7 : 0.1)) *
        exp(-d * 3.6) *
        b *
        0.8 +
      vec3(1.0, 0.88, 0.7) * exp(-d * d * 70.0) * 0.9;
  }
  gl_FragColor = vec4(
    f * smoothstep(1.0, 0.7, length(gl_PointCoord - 0.5) * 2.0) * uIntensity * 0.85,
    1.0
  );
}
