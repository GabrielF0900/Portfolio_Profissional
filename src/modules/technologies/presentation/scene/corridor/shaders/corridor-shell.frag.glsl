varying vec2 vUv;
varying vec3 vNormal, vWorldPosition;
void main() {
  vec3 w = vWorldPosition, c = vec3(0.014, 0.024, 0.05);
  if (vNormal.y < -0.5) {
    /* teto: placas, duas linhas de luz e o brilho azul das bordas */
    float a = abs(w.x), d = abs(a - 0.62);
    float seam = smoothstep(0.485, 0.497, abs(fract(w.z / 1.2) - 0.5));
    c += vec3(0.09, 0.16, 0.3) * exp(-d * 1.8) * 0.5;
    c *= 1.0 - 0.65 * seam;
    c += vec3(0.7, 0.88, 1.0) * (smoothstep(0.06, 0.04, d) * 1.7 + exp(-d * 8.0) * 0.2);
    c += vec3(0.05, 0.2, 0.52) * exp(-abs(a - 2.05) * 14.0);
  } else {
    float seam = smoothstep(0.46, 0.49, abs(fract(w.z * 1.6) - 0.5));
    c += vec3(0.05, 0.24, 0.68) * exp(-abs(w.y - 2.62) * 12.0) * 0.9;
    c *= 1.0 - 0.4 * seam;
    c += vec3(0.04, 0.14, 0.38) * exp(-w.y * 1.6) * 0.5;
  }
  gl_FragColor = vec4(toneMap(addAir(c, distance(w, uCameraPosition))), 1.0);
}
