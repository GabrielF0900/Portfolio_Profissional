varying vec3 vColor, vNormal, vWorldPosition;
uniform float uAccess;
/* peca muito clara: luz de acesso, que passa de laranja para verde quando a entrada e liberada */
void main() {
  vec3 N = normalize(vNormal), a = min(vColor, 1.0), v = normalize(uCameraPosition - vWorldPosition);
  float isAccessLight = step(4.0, vColor.g);
  vec3 light = mix(
    max(vColor - 1.0, 0.0),
    mix(vec3(1.7, 0.75, 0.2), vec3(0.2, 1.9, 0.8), uAccess),
    isAccessLight
  );
  float wall = max(-N.x * sign(vWorldPosition.x), 0.0);
  vec3 z = a * (1.0 - isAccessLight) *
    (vec3(0.08, 0.12, 0.22) + vec3(0.55, 0.78, 1.1) * (max(N.y, 0.0) * 0.55 + max(N.z, 0.0) * 0.42 + wall * 0.4));
  z += vec3(0.16, 0.36, 0.8) * pow(1.0 - max(dot(N, v), 0.0), 3.0) * 0.5 * (1.0 - isAccessLight);
  if (N.z > 0.9 && vWorldPosition.z < 8.8) {
    /* parede em placas, banhada por luz que sobe do piso e pela luz da porta */
    vec2 q = vec2(abs(vWorldPosition.x) - 1.12, vWorldPosition.y) / vec2(0.66, 0.775);
    vec2 pixel = fwidth(q), seam = smoothstep(vec2(0.485) - pixel, vec2(0.495), abs(fract(q) - 0.5));
    z *= (0.55 + 0.3 * smoothstep(0.2, 3.0, vWorldPosition.y)) * (1.0 - 0.45 * max(seam.x, seam.y));
    z += vec3(0.05, 0.2, 0.62) * exp(-vWorldPosition.y * 1.7) * (1.0 - isAccessLight);
    z += mix(vec3(0.36, 0.13, 0.02), vec3(0.02, 0.32, 0.13), uAccess) *
      exp(-max(abs(vWorldPosition.x) - 1.12, vWorldPosition.y - 2.76) * 5.0) * (1.0 - isAccessLight);
  }
  gl_FragColor = vec4(toneMap(z + light), 1.0);
}
