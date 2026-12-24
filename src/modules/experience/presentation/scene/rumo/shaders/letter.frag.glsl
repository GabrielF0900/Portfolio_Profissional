varying vec2 vUv;
uniform sampler2D uLetterMap;
uniform float uTime, uOpacity, uHighlight;
void main() {
  vec3 c = texture2D(uLetterMap, vUv, -0.9).rgb;
  if (!gl_FrontFacing) c = vec3(0.86, 0.88, 0.93);
  c *= mix(
    vec3(0.8, 0.84, 0.95),
    vec3(1.0, 0.985, 0.95),
    smoothstep(0.0, 1.0, vUv.x * 0.35 + vUv.y * 0.75)
  );
  vec2 q = min(vUv, 1.0 - vUv);
  float s = vUv.x * 0.7 + vUv.y;
  c += vec3(1.0, 0.8, 0.5) * exp(-pow((s - mod(uTime * 0.42, 3.4) + 0.6) * 7.0, 2.0)) * 0.16;
  c = mix(
    c,
    vec3(1.0, 0.66, 0.3),
    smoothstep(0.014, 0.006, min(q.x, q.y * 1.37)) * (0.45 + 0.55 * uHighlight)
  );
  gl_FragColor = vec4(c, smoothstep(0.35, 0.95, uOpacity));
}
