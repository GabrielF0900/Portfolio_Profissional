/* halo azul com fumaca de luz e ondas que se afastam a cada batida */
float getLight(vec2 q, float d) {
  /* o ruido e lido em circulo, para nao haver emenda onde o angulo da a volta */
  float smoke = texture2D(uNoise, q / (d + 0.35) * 0.22 + vec2(uTime * 0.012, -d * 0.4)).r;
  float o = exp(-d * d * 20.0) * (0.2 + 0.25 * uPulse) + exp(-d * d * 5.0) * (0.12 + 0.34 * smoke);
  for (int i = 0; i < 2; i++) {
    float f = fract(uTime * 0.21 + float(i) * 0.5);
    float wave = exp(-pow((d - 0.24 - f * 0.62) * (34.0 - 14.0 * f), 2.0));
    o += wave * (1.0 - f) * (1.0 - f) * smoothstep(0.0, 0.08, f) * 0.45;
  }
  return o * smoothstep(1.0, 0.7, d);
}
