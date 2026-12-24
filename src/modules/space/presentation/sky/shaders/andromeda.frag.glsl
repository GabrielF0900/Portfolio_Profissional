varying vec2 vUv;
uniform sampler2D uAndromedaMap;
uniform float uIntensity, uTime;
void main() {
  vec3 c = texture2D(uAndromedaMap, vUv, -0.6).rgb;
  c *= c;
  /* a luz corre devagar pelos bracos, e as estrelas soltas cintilam */
  vec2 q = (vUv - 0.5) * vec2(2.0, 4.2);
  float r = length(q),
    a = atan(q.y, q.x),
    wave = sin(2.0 * a - log(r + 0.05) * 7.2 + uTime * 0.35),
    /* a propria cor de cada estrela sorteia o ritmo dela, sem formar desenho */
    sparkle = sin(uTime * 2.1 + dot(c, vec3(131.0, 97.0, 173.0)));
  c *= 1.0 + 0.16 * wave * smoothstep(0.1, 0.4, r);
  c += c * smoothstep(0.35, 0.8, c.b) * sparkle * 0.35 * smoothstep(0.15, 0.4, r);
  float l = dot(c, vec3(0.33));
  c = max(mix(vec3(l), c, 1.22), 0.0) * 1.35;
  gl_FragColor = vec4(pow(1.0 - exp(-c * 1.5), vec3(0.56)) * uIntensity * smoothstep(0.002, 0.07, l), 1.0);
}
