varying vec3 vViewNormal, vObjectPosition;
uniform sampler2D uNoise;
uniform float uTime, uOpacity;
void main() {
  float f = pow(1.0 - abs(vViewNormal.z), 2.0);
  float q =
    texture2D(uNoise, vObjectPosition.xy * 1.4 + uTime * 0.03).r * 0.6 +
    texture2D(uNoise, vObjectPosition.zy * 2.1 - uTime * 0.02).r * 0.4;
  gl_FragColor = vec4(
    (vec3(0.25, 0.55, 1.0) * (f * 1.4 + 0.12) +
      vec3(1.0, 0.62, 0.3) * smoothstep(0.55, 0.75, q) * 0.6) *
      uOpacity,
    1.0
  );
}
