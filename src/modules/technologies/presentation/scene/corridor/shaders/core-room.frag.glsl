varying vec2 vUv;
varying vec3 vNormal, vWorldPosition;
void main() {
  vec3 w = vWorldPosition;
  /* vao por onde o corredor entra na sala */
  if (abs(w.x) < 3.05 && w.z > CORE_Z && w.y < 3.12) discard;
  float column = vUv.x * 44.0, index = floor(column), f = fract(column);
  vec3 c = vec3(0.014, 0.024, 0.052);
  if (w.y < 3.4) {
    vec2 q = vec2((f - 0.06) / 0.88, (w.y - 0.12) / 3.2);
    if (q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0) {
      c = drawServers(q, index + 70.0, 26.0, 0.9) * 1.6;
    }
  }
  /* energia que sobe pelas colunas, entre um armario e outro */
  float rise = pow(0.5 + 0.5 * sin(w.y * 2.2 - uTime * 1.2 + index * 1.7), 6.0);
  float edge = min(f, 1.0 - f);
  c += vec3(0.12, 0.45, 1.0) * (exp(-edge * 60.0) + exp(-edge * 14.0) * 0.12) *
    (0.14 + 0.4 * rise) * smoothstep(6.0, 2.5, w.y);
  /* anel de luz no alto e claridade do nucleo na parede */
  float ring = abs(w.y - 3.62);
  c += vec3(0.36, 0.68, 1.0) * exp(-ring * 15.0) * 0.8;
  c += vec3(0.12, 0.3, 0.8) * exp(-ring * 2.2) * 0.28;
  c += vec3(0.12, 0.25, 0.7) * exp(-pow(length(w.xy - vec2(0.0, CORE_Y)) * 0.33, 2.0)) * 0.32;
  c = toneMap(addAir(c, distance(w, uCameraPosition) * 0.6));
  /* o alto da parede some na escuridao do teto */
  gl_FragColor = vec4(mix(c, vec3(0.012, 0.028, 0.075), smoothstep(4.2, CORE_ROOM_HEIGHT - 0.2, w.y)), 1.0);
}
