uniform sampler2D uNoise;
uniform float uTime, uBeat, uOpacity;
varying vec3 vViewNormal, vObjectPosition;
/* veias de energia que se enrolam em volta do miolo */
void main() {
  float facing = abs(normalize(vViewNormal).z), rim = pow(1.0 - facing, 2.2);
  vec3 d = normalize(vObjectPosition);
  float angle = uTime * 0.1 + d.y * 1.4;
  vec2 q = mat2(cos(angle), -sin(angle), sin(angle), cos(angle)) * d.xz;
  vec2 warp = vec2(
    texture2D(uNoise, q * 0.42 + uTime * 0.021).r,
    texture2D(uNoise, q * 0.42 - uTime * 0.017 + 0.5).r
  ) - 0.5;
  float a = texture2D(uNoise, q * 0.3 + d.y * 0.2 + warp * 0.55).r;
  float b = texture2D(uNoise, vec2(d.y * 0.34, q.x * 0.34) + warp * 0.8 - uTime * 0.03).r;
  float veins = exp(-abs(a - 0.5) * 46.0) + exp(-abs(b - 0.5) * 60.0) * 0.8;
  vec3 c = mix(vec3(0.03, 0.14, 0.8), vec3(0.04, 0.55, 1.0), a) * (0.1 + 0.2 * facing);
  c += vec3(0.24, 0.72, 1.0) * veins * (0.4 + 0.5 * uBeat);
  c += vec3(0.3, 0.62, 1.0) * rim * 1.05;
  c += vec3(1.0, 0.46, 0.14) * smoothstep(0.55, 0.74, b) * (0.75 + 0.3 * sin(uTime * 0.7 + d.y * 4.0));
  c += vec3(0.75, 0.4, 1.0) * smoothstep(0.58, 0.78, a) * 0.5;
  gl_FragColor = vec4(c * 0.72 * uOpacity, 1.0);
}
