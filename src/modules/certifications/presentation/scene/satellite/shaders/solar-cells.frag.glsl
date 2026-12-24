varying vec2 vUv;
varying vec3 vViewNormal, vViewPosition;
uniform float uTime, uOpacity;
void main() {
  vec2 g = vUv * vec2(6.0, 8.0),
    f = abs(fract(g) - 0.5),
    id = floor(g);
  float n = fract(sin(dot(id, vec2(12.9, 78.2))) * 43758.5);
  vec3 E = normalize(vViewNormal);
  if (E.z < 0.0) E = -E;
  vec3 r = reflect(normalize(vViewPosition), E);
  vec3 c = mix(vec3(0.018, 0.045, 0.19), vec3(0.035, 0.13, 0.42), n) * (0.8 + 0.5 * vUv.y);
  c +=
    vec3(0.1, 0.3, 0.85) * pow(1.0 - E.z, 2.0) * 0.6 +
    vec3(0.5, 0.7, 1.0) * pow(max(dot(r, normalize(vec3(-0.5, 0.7, 0.5))), 0.0), 14.0) * 0.9;
  c +=
    vec3(0.35, 0.65, 1.0) *
    exp(-pow((vUv.x + vUv.y * 0.45 - mod(uTime * 0.16, 2.6) + 0.5) * 7.0, 2.0)) *
    0.42;
  float l = smoothstep(0.445, 0.475, max(f.x, f.y));
  c = mix(c, vec3(0.55, 0.66, 0.85), l * 0.6);
  float b = smoothstep(0.485, 0.492, max(abs(vUv.x - 0.5), abs(vUv.y - 0.5)));
  c = mix(c, vec3(0.72, 0.78, 0.88), b);
  gl_FragColor = vec4(pow(1.0 - exp(-c * 1.7), vec3(0.78)), smoothstep(0.0, 0.5, uOpacity));
}
