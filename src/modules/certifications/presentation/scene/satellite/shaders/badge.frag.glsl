varying vec2 vUv;
varying vec3 vViewNormal;
uniform sampler2D uBadgeMap;
uniform float uOpacity, uHighlight;
void main() {
  vec4 c = texture2D(uBadgeMap, vUv, -0.8);
  vec2 q = (vUv - 0.5) * 2.0;
  float al = getBadgeShape(q, c.a);
  vec3 k = mix(vec3(dot(c.rgb, vec3(0.3, 0.59, 0.11))), c.rgb, 1.14) * 1.08;
  float s = vUv.x * 0.8 + vUv.y * 0.6;
  k += vec3(0.75, 0.88, 1.0) * exp(-pow((s - mod(uTime * 0.32, 3.2) + 0.6) * 9.0, 2.0)) * 0.42;
  k += vec3(0.35, 0.6, 1.0) * uHighlight * 0.16;
  k += vec3(0.3, 0.5, 1.0) * pow(1.0 - abs(normalize(vViewNormal).z), 2.0) * 0.8;
  finishBadge(c.rgb, vUv, k, al);
  gl_FragColor = vec4(k, al * smoothstep(0.15, 0.75, uOpacity));
}
