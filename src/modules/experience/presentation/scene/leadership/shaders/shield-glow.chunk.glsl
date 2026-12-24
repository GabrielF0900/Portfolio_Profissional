uniform float uTime;
vec3 getSurfaceGlow(vec3 o, vec3 k) {
  vec3 z = vec3(0.0);
  if (o.z > 0.036 && k.b > 0.7 && k.r < 0.3) {
    vec2 p = o.xy * 26.0;
    vec2 r = vec2(1.0, 1.732),
      h = r * 0.5,
      A = mod(p, r) - h,
      B = mod(p - h, r) - h,
      G = dot(A, A) < dot(B, B) ? A : B;
    vec2 G2 = abs(G);
    float x = 0.5 - max(dot(G2, normalize(r)), G2.x);
    vec2 id = p - G;
    float br = 0.5 + 0.5 * sin(uTime * 1.4 + id.x * 1.7 + id.y * 2.3);
    float va = exp(-pow((o.y - mix(0.34, -0.34, fract(uTime * 0.2))) * 13.0, 2.0));
    z +=
      vec3(0.16, 0.45, 1.0) * smoothstep(0.09, 0.02, x) * (0.28 + va * 1.3) +
      vec3(0.1, 0.34, 0.85) * (br * br * 0.2 + va * 0.55);
  }
  return z;
}
