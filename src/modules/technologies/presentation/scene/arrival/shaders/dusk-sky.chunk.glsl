/* ceu do anoitecer: indigo no alto, rosa no meio e laranja onde o Sol acabou de se por */
vec3 getSky(vec3 d) {
  float y = max(d.y, 0.0);
  float sunset = smoothstep(-0.35, 1.05, -d.x * 0.95 - d.z * 0.22);
  vec3 c = mix(vec3(0.036, 0.072, 0.21), vec3(0.006, 0.016, 0.075), smoothstep(0.0, 0.75, y));
  c += mix(vec3(0.07, 0.13, 0.36), vec3(0.62, 0.2, 0.26), sunset) * exp(-y * 6.0) * 0.62;
  c += vec3(1.1, 0.46, 0.14) * exp(-y * 15.0) * sunset * 0.38;
  return c;
}
/* o que esta longe ganha a cor do horizonte atras dele */
vec3 addDuskAir(vec3 c, vec3 world, vec3 camera) {
  vec3 d = world - camera;
  float l = length(d);
  /* visto do alto, o chao distante termina na mesma cor do horizonte */
  float isFarGround = step(d.y, 0.0) * smoothstep(450.0, 1050.0, l);
  float height = (abs(d.y) * 0.15 + 0.01) * (1.0 - isFarGround);
  vec3 horizon = getSky(normalize(vec3(d.x, height, d.z)));
  return mix(c, horizon, 1.0 - exp(-l * l * 0.0000034));
}
