varying vec2 q;
uniform sampler2D uPlanetMap;
uniform vec3 uLightDirection, uHaloColor;
uniform vec2 uAxis;
uniform float uOpacity, uTurn, uRelief;
const float RING_START = 1.24, RING_END = 2.27;
/* da linha de visao para o eixo do planeta, com o polo norte para cima e um pouco para a frente */
mat3 getPlanetFrame() {
  float c = cos(uAxis.x), s = sin(uAxis.x), t = sin(uAxis.y), u = cos(uAxis.y);
  vec3 up = vec3(-s * u, c * u, t);
  vec3 right = normalize(cross(up, vec3(0.0, 0.0, 1.0)));
  return mat3(right, up, cross(right, up));
}
vec2 toMap(vec3 local) {
  return vec2(atan(local.x, local.z) / 6.283185 + 0.5 + uTurn, asin(clamp(local.y, -1.0, 1.0)) / 3.141593 + 0.5);
}
#ifdef HAS_RINGS
/* cor e densidade dos aneis: C, B, divisao de Cassini, A e a falha de Encke */
vec4 getRings(float r) {
  float w = max(fwidth(r), 0.0005);
  float inside = smoothstep(RING_START - w, RING_START + w, r) * smoothstep(RING_END + w, RING_END - w, r);
  float density = mix(0.24, 0.95, smoothstep(1.5, 1.55, r));
  density = mix(density, 0.05, smoothstep(1.94, 1.96, r) * smoothstep(2.04, 2.02, r));
  density = mix(density, 0.66, smoothstep(2.03, 2.05, r));
  density *= 1.0 - 0.8 * smoothstep(0.012 + w, 0.0, abs(r - 2.21));
  float grooves = sin(r * 190.0) * 0.5 + sin(r * 83.0 + 1.3) * 0.3 + sin(r * 37.0) * 0.4;
  density *= 1.0 + 0.16 * grooves * smoothstep(0.03, 0.004, w);
  vec3 c = mix(vec3(0.6, 0.5, 0.39), vec3(1.0, 0.89, 0.7), clamp(density + 0.08 * grooves, 0.0, 1.0));
  return vec4(c, clamp(density, 0.0, 1.0) * inside);
}
#endif
void main() {
  float d = length(q), w = fwidth(d);
  mat3 frame = getPlanetFrame();
  vec3 light = uLightDirection;
  vec3 color = vec3(0.0);
  float alpha = 0.0;
  float disc = smoothstep(1.0 + w, 1.0 - w, d);
  float depth = sqrt(max(1.0 - d * d, 0.0));
  if (disc > 0.0) {
    vec3 n = vec3(q, depth);
    vec3 local = n * frame;
    vec2 map = toMap(local);
    /* a emenda do mapa nao pode escolher um mipmap menor */
    vec2 dx = dFdx(map), dy = dFdy(map);
    dx.x = fract(dx.x + 0.5) - 0.5;
    dy.x = fract(dy.x + 0.5) - 0.5;
    vec4 texel = textureGrad(uPlanetMap, map, dx, dy);
    float e = 0.0022;
    vec2 slope = vec2(
      texel.a - textureGrad(uPlanetMap, map + vec2(e, 0.0), dx, dy).a,
      texel.a - textureGrad(uPlanetMap, map + vec2(0.0, e * 2.0), dx, dy).a
    );
    vec3 east = normalize(cross(frame[1], n));
    vec3 bumped = normalize(n + (east * slope.x + cross(n, east) * slope.y) * uRelief);
    float lit = smoothstep(-0.06, 0.2, dot(n, light)) * clamp(dot(bumped, light) * 0.95 + 0.12, 0.0, 1.2);
    #ifdef HAS_RINGS
    /* sombra dos aneis no planeta */
    float reach = -local.y / dot(light, frame[1]);
    if (reach > 0.0) lit *= 1.0 - 0.72 * getRings(length((n + light * reach) * frame * vec3(1.0, 0.0, 1.0))).a;
    #endif
    vec3 body = texel.rgb * texel.rgb;
    vec3 surface = body * (lit * 1.75 * vec3(1.0, 0.97, 0.91) + vec3(0.012, 0.018, 0.035));
    float rim = pow(1.0 - depth, 3.2);
    surface += uHaloColor * rim * smoothstep(-0.25, 0.6, dot(n, light)) * 0.9;
    surface *= 0.62 + 0.38 * pow(depth, 0.45);
    color = surface * disc;
    alpha = disc;
  }
  /* atmosfera fina do lado do Sol */
  float outside = max(d - 1.0, 0.0);
  color += uHaloColor * exp(-outside * 15.0) * (1.0 - disc) * smoothstep(-0.3, 0.8, dot(normalize(q + 1e-4), normalize(light.xy))) * 0.34;
  #ifdef HAS_RINGS
  /* onde a linha de visao cruza o plano dos aneis */
  vec3 pole = frame[1];
  float z = -dot(q, pole.xy) / pole.z;
  vec3 p = vec3(q, z);
  vec4 rings = getRings(length(p));
  /* atras do planeta, o anel some junto com a borda suave do disco */
  rings.a *= z < 0.0 ? 1.0 - disc : 1.0;
  if (rings.a > 0.0) {
    float along = dot(p, light);
    float shadow = along < 0.0 ? smoothstep(0.94, 1.04, length(p - light * along)) : 1.0;
    vec3 ice = rings.rgb * rings.rgb * (0.05 + 1.3 * shadow) * (0.55 + 0.45 * abs(dot(pole, light)) * 2.0);
    color = mix(color, ice, rings.a);
    alpha = mix(alpha, 1.0, rings.a);
  }
  #endif
  color = pow(1.0 - exp(-color * 1.75), vec3(0.62));
  gl_FragColor = vec4(color, alpha) * uOpacity;
}
