/* linhas finas que viram um tom medio ao longe, sem cintilar */
float getGrid(vec2 cells, float thickness) {
  vec2 width = fwidth(cells);
  vec2 d = abs(fract(cells) - 0.5);
  vec2 lines = smoothstep(0.5 - thickness - width, vec2(0.5 - thickness) + width, d);
  float far = smoothstep(0.3, 0.9, max(width.x, width.y));
  return mix(max(lines.x, lines.y), thickness * 1.6, far);
}
void main() {
  StationLight light = getStationLight();
  float grid = getGrid(vUv * vec2(8.0, 60.0), 0.05);
  float panels = getGrid(vUv * vec2(2.0, 15.0), 0.03);
  float facing = dot(light.normal, uSunDirection);
  /* a frente azul encara o Sol; o verso deixa ver o cobre das mantas */
  vec3 front = mix(vec3(0.03, 0.08, 0.42), vec3(0.06, 0.17, 0.62), vUv.y);
  vec3 back = vec3(0.6, 0.31, 0.1);
  vec3 cell = mix(back, front, step(0.0, facing));
  cell = mix(cell, vec3(0.85, 0.66, 0.36), max(grid * 0.34, panels * 0.7));
  float through = facing < 0.0 ? 0.42 : 1.0;
  vec3 c = cell * (light.earthshine * 1.2 + vec3(1.0, 0.94, 0.84) * abs(facing) * light.sun * through * 1.15);
  /* reflexo do Sol correndo pelas asas */
  vec3 h = normalize(uSunDirection + light.view);
  float n = abs(dot(light.normal, h));
  c += vec3(1.0, 0.72, 0.36) * (pow(n, 60.0) * 1.5 + pow(n, 9.0) * 0.16) * light.sun;
  float edge = pow(1.0 - abs(dot(light.normal, light.view)), 4.0);
  c += vec3(0.24, 0.45, 0.9) * edge * 0.35 * light.day;
  gl_FragColor = vec4(finish(c), uOpacity);
}
