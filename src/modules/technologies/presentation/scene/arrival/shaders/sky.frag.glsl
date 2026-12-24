varying vec3 vDirection;
uniform sampler2D uNoise;
void main() {
  vec3 d = normalize(vDirection), c = getSky(d);
  /* faixas de nuvem, acesas por baixo pelo Sol */
  float sunset = smoothstep(-0.35, 1.05, -d.x * 0.95 - d.z * 0.22);
  vec2 plane = d.xz / (max(d.y, 0.0) + 0.16);
  float cloud =
    texture2D(uNoise, plane * vec2(0.05, 0.1) + uTime * 0.0006).r * 0.65 +
    texture2D(uNoise, plane * vec2(0.13, 0.27) - uTime * 0.0009).r * 0.35;
  cloud = smoothstep(0.52, 0.8, cloud) * smoothstep(0.0, 0.1, d.y) * smoothstep(0.75, 0.2, d.y);
  c = mix(c, c * 0.8 + mix(vec3(0.06, 0.09, 0.22), vec3(0.75, 0.26, 0.24), sunset) * 0.55, cloud * 0.8);

  vec2 grid = vec2(atan(d.x, d.z) * 60.0, d.y * 90.0), cell = floor(grid);
  float k = random(cell);
  float star = smoothstep(0.16, 0.0, length(fract(grid) - 0.5)) * step(0.955, k);
  c += vec3(0.8, 0.9, 1.0) * star * smoothstep(0.12, 0.5, d.y) * (1.0 - cloud) *
    (0.5 + 0.4 * sin(uTime * (1.0 + k * 2.0) + k * 60.0));
  gl_FragColor = vec4(toneMap(c), 1.0);
}
