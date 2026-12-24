varying vec3 vWorldPosition, vNormal, vObjectPosition;
varying float vSeed;
void main() {
  vec3 N = normalize(vNormal), v = normalize(uCameraPosition - vWorldPosition);
  vec3 c;
  if (abs(N.x) > 0.5) {
    vec2 p = vec2(vObjectPosition.z / 0.9 + 0.5, vObjectPosition.y / 2.32);
    if (N.x > 0.0) p.x = 1.0 - p.x;
    vec2 q = (p - vec2(0.07, 0.045)) / vec2(0.86, 0.91);
    float isFace = step(0.0, q.x) * step(q.x, 1.0) * step(0.0, q.y) * step(q.y, 1.0);
    c = mix(vec3(0.03, 0.044, 0.078), drawServers(q, vSeed, 20.0, 0.77), isFace);
    c += c * getCeilingLight(vWorldPosition, N, v, 0.0) * 1.8;
    /* porta de vidro: um reflexo claro que corre na diagonal conforme a camera passa */
    float sheen = exp(-pow((q.y - 0.5 + (vWorldPosition.z - uCameraPosition.z) * 0.16) * 3.4, 2.0));
    c += vec3(0.05, 0.11, 0.24) * sheen * isFace * 0.55;
    /* linha de luz na lateral do armario, com um pulso que desce em direcao ao nucleo */
    float pulse = fract(vWorldPosition.z * 0.05 + uTime * 0.14);
    float glow = 0.42 + 1.5 * exp(-pulse * 9.0) * smoothstep(0.0, 0.05, pulse);
    c += vec3(0.1, 0.44, 1.0) *
      (exp(-abs(p.x - 0.03) * 120.0) + exp(-abs(p.x - 0.03) * 22.0) * 0.18) *
      smoothstep(0.02, 0.1, p.y) * glow;
  } else {
    c = vec3(0.02, 0.03, 0.055) * (1.0 + getCeilingLight(vWorldPosition, N, v, 0.2) * 2.4);
  }
  gl_FragColor = vec4(toneMap(addAir(c, distance(vWorldPosition, uCameraPosition))), 1.0);
}
