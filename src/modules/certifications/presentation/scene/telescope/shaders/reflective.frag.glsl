varying vec3 vColor, vViewNormal, vViewPosition, vObjectPosition;
uniform float uOpacity;
void main() {
  vec3 E = normalize(vViewNormal),
    I = normalize(vViewPosition);
  bool tras = E.z < 0.0;
  if (dot(E, I) > 0.0) E = -E;
  vec3 z = getReflection(E, I, vColor, vObjectPosition, tras);
  gl_FragColor = vec4(pow(1.0 - exp(-z * 1.55), vec3(0.78)), smoothstep(0.0, 0.5, uOpacity));
  if (uOpacity < 0.01) discard;
}
