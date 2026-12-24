varying vec3 vColor, vNormal, vWorldPosition;
void main() {
  vec3 N = normalize(vNormal), w = vWorldPosition;
  vec3 z = lightAtDusk(vColor, N, w);
  if (N.z > 0.9 && w.z > 13.0 && w.z < 14.1 && max(vColor.r, vColor.b) < 1.0) {
    /* placas da fachada, com a claridade azul que vem do letreiro */
    vec2 q = w.xy / vec2(2.2, 1.15), f = fwidth(q), g = abs(fract(q) - 0.5);
    vec2 seam = smoothstep(vec2(0.485, 0.475) - f, vec2(0.495, 0.49), g);
    z *= 1.0 - 0.38 * max(seam.x, seam.y) * (1.0 - smoothstep(0.1, 0.5, max(f.x, f.y)));
    z += min(vColor, 1.0) * vec3(0.16, 0.42, 1.05) *
      (exp(-abs(w.y - 5.4) * 1.1) * 0.6 + exp(-length((w.xy - vec2(0.0, 7.3)) * vec2(0.2, 0.7))) * 0.8);
  }
  gl_FragColor = vec4(toneMap(addDuskAir(z, w, uCameraPosition)), 1.0);
}
