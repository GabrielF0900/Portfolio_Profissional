varying vec4 vColor;
varying vec3 vLightning;
varying float vOpacity, vRotation;
uniform sampler2D uPuffMap;
void main() {
  vec2 q = gl_PointCoord - 0.5;
  float s = sin(vRotation),
    o = cos(vRotation);
  vec4 x = texture2D(uPuffMap, mat2(o, -s, s, o) * q + 0.5);
  float lz = clamp(0.5 + (-q.x * 0.42 - q.y) * 0.85, 0.0, 1.0);
  gl_FragColor = vec4(
    vColor.rgb * (0.8 + 0.34 * x.r) * (0.68 + 0.55 * lz) + vLightning * (0.4 + x.r),
    x.a * vOpacity
  );
}
