varying vec2 vUv;
uniform sampler2D uPanelMap;
uniform float uOpacity, uDone, uHighlight, uTime;
void main() {
  vec4 c = texture2D(uPanelMap, vUv);
  vec3 k = c.rgb;
  float br = pow(
    max(0.0, 1.0 - abs(vUv.x + vUv.y * 0.35 - fract(uTime * 0.13) * 3.2 + 0.8) * 5.0),
    2.0
  );
  k += vec3(0.35, 0.55, 0.9) * br * 0.22 + vec3(0.3, 0.55, 1.0) * uHighlight * 0.35;
  if (uDone > 0.001) {
    vec2 q = (vUv - vec2(0.86, 0.2)) * vec2(1.7, 1.0);
    float d = length(q);
    vec3 g = vec3(0.3, 0.95, 0.66);
    k = mix(k, g, smoothstep(0.105, 0.095, d) * uDone);
    vec2 p1 = vec2(-0.045, 0.0),
      p2 = vec2(-0.012, -0.036),
      p3 = vec2(0.052, 0.042);
    float e1 = clamp(dot(q - p1, p2 - p1) / dot(p2 - p1, p2 - p1), 0.0, 1.0),
      e2 = clamp(dot(q - p2, p3 - p2) / dot(p3 - p2, p3 - p2), 0.0, 1.0);
    float dd = min(
      length(q - mix(p1, p2, e1)),
      length(q - mix(p2, p3, e2 * smoothstep(0.4, 1.0, uDone)))
    );
    k = mix(k, vec3(0.01, 0.08, 0.1), smoothstep(0.014, 0.008, dd) * uDone);
  }
  gl_FragColor = vec4(k, c.a * uOpacity);
}
