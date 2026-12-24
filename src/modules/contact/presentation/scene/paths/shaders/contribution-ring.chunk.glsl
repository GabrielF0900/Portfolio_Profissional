/* dois aneis de quadros, como o grafico de contribuicoes */
float getLight(vec2 q, float d) {
  float turn = atan(q.y, q.x) / 6.28318 * 30.0;
  float cell = mod(floor(turn), 30.0);
  vec2 place = vec2(fract(turn) - 0.5, (d - 0.8) * 9.0);
  float pixel = fwidth(d) * 9.0, light = 0.0;
  for (int row = 0; row < 2; row++) {
    vec2 edge = abs(place - vec2(0.0, float(row) - 0.5));
    float level = pow(0.5 + 0.5 * sin(uTime * 0.8 + sin(cell * 12.9 + float(row) * 47.0) * 30.0), 2.0);
    light += smoothstep(0.38 + pixel, 0.38 - pixel, max(edge.x, edge.y)) * (0.14 + 0.86 * level);
  }
  return light;
}
