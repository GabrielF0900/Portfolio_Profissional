varying vec3 vColor, vNormal, vWorldPosition, vViewNormal;
void main() {
  vec3 N = normalize(vNormal), v = normalize(uCameraPosition - vWorldPosition);
  vec3 c = min(vColor, 1.0);
  vec3 z = c * (0.35 + getCeilingLight(vWorldPosition, N, v, 0.5));
  /* cada arco se acende quando o pulso passa por ele, no caminho ate o nucleo */
  float pulse = fract(vWorldPosition.z * 0.05 + uTime * 0.14);
  float light = 0.55 + 1.7 * exp(-pulse * 9.0) * smoothstep(0.0, 0.05, pulse);
  z += max(vColor - 1.0, 0.0) * light;
  gl_FragColor = vec4(toneMap(addAir(z, distance(vWorldPosition, uCameraPosition))), 1.0);
}
