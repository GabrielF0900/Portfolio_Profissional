varying vec3 vRay;
uniform samplerCube uNebulae;
uniform sampler2D uDiskPattern;
uniform float uTime, uOpacity, uFlare;
const float DISK_START = 2.7, DISK_END = 10.6, TURN = 6.2831853;
/* sorteio sem senos, igual em qualquer placa de video */
vec3 hash33(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.xxy + p.yxx) * p.zyx);
}
/* uma estrela por celula da face do cubo, longe das bordas para nao ser cortada */
vec3 getStars(vec3 d, float cells, float share, float footprint, float seed) {
  vec3 a = abs(d);
  float m = max(a.x, max(a.y, a.z));
  vec2 face = a.x == m ? d.yz : a.y == m ? d.xz : d.xy;
  float side = a.x == m ? sign(d.x) : a.y == m ? 2.0 * sign(d.y) : 3.0 * sign(d.z);
  vec2 g = (face / m * 0.5 + 0.5) * cells;
  vec3 h = hash33(vec3(floor(g), side * 17.0 + seed));
  if (h.z > share) return vec3(0.0);
  float k = h.z / share;
  vec2 offset = fract(g) - 0.3 - 0.4 * h.xy;
  float size = footprint * cells * 0.75;
  float radius = max(0.03 + 0.05 * k * k, size);
  float glow = exp(-dot(offset, offset) / (radius * radius) * 2.4);
  /* perto do anel, a estrela se espalha e perde brilho */
  glow *= min(1.0, 0.0036 / (radius * radius)) * smoothstep(0.3, 0.12, radius);
  vec3 tint = mix(vec3(0.62, 0.76, 1.0), vec3(1.0, 0.8, 0.58), h.x);
  return tint * glow * (0.35 + 1.9 * k * k * k);
}
vec3 getSky(vec3 d, float footprint) {
  vec3 nebula = textureLod(uNebulae, d, 0.0).rgb;
  vec3 c = nebula * nebula * 1.5;
  c += getStars(d, 46.0, 0.27, footprint, 3.0) * 1.9;
  c += getStars(d, 104.0, 0.32, footprint, 11.0);
  return c;
}
float getPattern(float r, float angle, float shift, float detail) {
  vec2 at = vec2(angle / TURN + shift, (r - DISK_START) / (DISK_END - DISK_START));
  return textureLod(uDiskPattern, at, detail).r;
}
/* cor e densidade do gas, com o lado que vem na nossa direcao mais claro */
vec4 getDisk(vec3 p, float r, float footprint) {
  float angle = atan(p.x, p.z);
  float speed = 1.35 * pow(r, -1.5) * 6.0;
  /* o miolo gira mais rapido: duas copias se revezam antes de o desenho se enrolar demais */
  float cycle = uTime / 9.0;
  float a = fract(cycle), b = fract(cycle + 0.5);
  float detail = clamp(log2(footprint * 34.0), 0.0, 7.0);
  float first = getPattern(r, angle - speed * (a - 0.5) * 9.0, floor(cycle) * 0.37, detail);
  float second = getPattern(r, angle - speed * (b - 0.5) * 9.0, floor(cycle + 0.5) * 0.37 + 0.5, detail);
  float gas = mix(second, first, 1.0 - abs(a * 2.0 - 1.0));
  float edges = smoothstep(DISK_START, DISK_START + 0.55, r) * smoothstep(DISK_END, DISK_END - 4.2, r);
  float heat = pow(DISK_START / r, 1.15);
  float filaments = smoothstep(0.06, 0.72, gas);
  vec3 motion = normalize(vec3(p.z, 0.0, -p.x)) * min(0.62, sqrt(0.5 / max(r - 1.0, 0.6)));
  float approach = dot(motion, normalize(uEye - p));
  float shift = sqrt(1.0 - 1.0 / r) * sqrt(1.0 - dot(motion, motion)) / (1.0 - approach);
  float light = heat * (0.26 + 1.3 * filaments * filaments) * pow(shift, 2.4) * (1.0 + uFlare * 1.4 * heat);
  /* do vermelho escuro ao branco, conforme a temperatura que chega ate nos */
  float warmth = clamp(heat * shift * (0.62 + 0.55 * filaments) * 1.25, 0.0, 1.4);
  vec3 c = mix(vec3(0.75, 0.09, 0.015), vec3(1.0, 0.36, 0.07), smoothstep(0.05, 0.42, warmth));
  c = mix(c, vec3(1.0, 0.72, 0.36), smoothstep(0.38, 0.8, warmth));
  c = mix(c, vec3(0.93, 0.95, 1.0), smoothstep(0.8, 1.35, warmth));
  return vec4(c * light * 3.9, edges * clamp(0.42 + filaments * 0.8, 0.0, 0.97));
}
void main() {
  vec3 ray = normalize(vRay);
  float distance = length(uEye);
  vec3 outward = uEye / distance;
  float facing = -dot(ray, outward);
  vec3 across = ray + outward * facing;
  float sine = max(length(across), 1e-5);
  across /= sine;
  float impact = distance * sine / sqrt(1.0 - 1.0 / distance);
  float start = asin(clamp(impact / distance, 0.0, 1.0));
  float pixel = fwidth(impact);
  vec3 color = vec3(0.0);
  float clear = 1.0;
  /* o raio cruza o plano do disco a cada meia volta */
  if (facing > 0.0) {
    float crossing = atan(-outward.y, across.y);
    crossing = mod(crossing, 3.1415927);
    for (int i = 0; i < 2; i++) {
      float u = getProximity(impact, start + crossing);
      if (u > 0.08 && u < 0.42) {
        float r = 1.0 / u;
        vec3 p = r * (cos(crossing) * outward + sin(crossing) * across);
        /* cada volta a mais espreme a imagem do disco */
        float footprint = pixel * (i == 0 ? 1.0 + 0.6 / max(abs(outward.y), 0.12) : 7.0);
        vec4 disk = getDisk(p, r, footprint);
        color += clear * disk.rgb * disk.a;
        clear *= 1.0 - disk.a;
      }
      crossing += 3.1415927;
    }
  }
  float isFree = facing > 0.0 ? smoothstep(CRITICAL_IMPACT - pixel, CRITICAL_IMPACT + pixel, impact) : 1.0;
  if (isFree > 0.0 && clear > 0.01) {
    float turn = 3.1415927 + max(getDeflection(max(impact, CRITICAL_IMPACT + 0.002)), 0.0) - start;
    vec3 d = facing > 0.0 ? cos(turn) * outward + sin(turn) * across : ray;
    float footprint = min(length(fwidth(d)), 0.2);
    color += clear * isFree * getSky(d, footprint);
  }
  /* anel de fotons e o clarao do gas em volta da sombra */
  float gap = abs(impact - CRITICAL_IMPACT);
  float ring = max(0.022, pixel * 1.1);
  color += vec3(1.0, 0.66, 0.36) * (exp(-gap * gap / (ring * ring)) * 0.9 * min(1.0, 0.03 / ring) + exp(-gap * 9.0) * 0.16) * step(0.0, facing) * clear;
  color += vec3(1.0, 0.42, 0.14) * exp(-max(impact - CRITICAL_IMPACT, 0.0) * 0.3) * smoothstep(1.6, 3.4, impact) * 0.05 * (1.0 + uFlare);
  color = 1.0 - exp(-color * 1.25);
  color = max(mix(vec3(dot(color, vec3(0.3, 0.59, 0.11))), color, 1.12), 0.0);
  gl_FragColor = vec4(pow(color, vec3(0.72)), uOpacity);
}
