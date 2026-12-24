varying vec2 q;
uniform sampler2D uMoonMap;
uniform vec3 uLightDirection;
uniform vec2 uShadowCenter;
uniform float uOpacity, uEclipse, uTime;
void main() {
  float d = length(q),
    w = fwidth(d);
  vec3 sol = vec3(1.0, 0.965, 0.9);
  float cheia = clamp(uLightDirection.z * 0.5 + 0.5, 0.0, 1.0);
  /* brilho em volta, que acompanha a fase e fica vermelho no eclipse */
  float g = exp(-max(d - 1.0, 0.0) * 2.6) * step(1.0, d) * smoothstep(2.6, 1.5, d);
  vec3 o =
    mix(vec3(0.5, 0.62, 0.92), vec3(0.95, 0.26, 0.08), uEclipse) *
    g *
    (0.03 + 0.17 * cheia * cheia);
  float al = 0.0;
  if (d < 1.0 + w) {
    vec3 n = vec3(q, sqrt(max(1.0 - d * d, 0.0)));
    vec2 uv = vec2(atan(n.x, n.z) / 6.28318 + 0.5, asin(clamp(n.y, -1.0, 1.0)) / 3.14159 + 0.5);
    float x = texture2D(uMoonMap, uv).r;
    vec2 b = vec2(0.0022, 0.0044);
    vec3 N = normalize(
      n +
        vec3(
          x - texture2D(uMoonMap, uv + vec2(b.x, 0.0)).r,
          x - texture2D(uMoonMap, uv + vec2(0.0, b.y)).r,
          0.0
        ) *
          1.5 *
          (1.0 - cheia * 0.6)
    );
    float so = dot(n, uLightDirection),
      lu = smoothstep(-0.04, 0.13, so) * clamp(dot(N, uLightDirection) * 0.75 + 0.45, 0.0, 1.4),
      al0 = pow(x, 1.35) * 1.55 + 0.05;
    vec3 c = al0 * sol * lu;
    /* luz cinerea: a parte escura recebe um pouco da luz da Terra */
    c +=
      al0 * vec3(0.045, 0.064, 0.118) * (0.45 + 0.55 * (1.0 - cheia)) +
      vec3(0.16, 0.26, 0.55) * pow(1.0 - n.z, 3.0) * 0.22 * (1.0 - cheia);
    /* sombra da Terra, com a borda azulada e o centro cor de cobre */
    float h = length(q - uShadowCenter) - 2.55,
      som = smoothstep(0.16, -0.1, h),
      pen = smoothstep(1.3, 0.0, h);
    vec3 sg =
      al0 *
        mix(vec3(0.62, 0.125, 0.045), vec3(0.34, 0.034, 0.018), smoothstep(-0.2, -2.3, h)) *
        1.25 +
      vec3(0.16, 0.03, 0.01) * pow(1.0 - n.z, 2.0);
    vec3 u = mix(c * (1.0 - 0.45 * pen), sg, som);
    u += al0 * vec3(0.06, 0.3, 0.46) * exp(-pow((h + 0.02) / 0.12, 2.0)) * 0.55 * step(0.001, som);
    o = mix(o, u, smoothstep(1.0 + w, 1.0 - w, d));
    al = smoothstep(1.0 + w, 1.0 - w, d);
  }
  o = pow(1.0 - exp(-o * 1.7), vec3(0.8));
  gl_FragColor = vec4(o * uOpacity, al * uOpacity);
}
