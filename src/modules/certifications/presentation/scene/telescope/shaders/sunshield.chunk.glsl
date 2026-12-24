vec3 getReflection(vec3 E, vec3 I, vec3 k, vec3 o, bool isBackFace) {
  vec3 z;
  float an = atan(o.x, o.z),
    rr = length(o.xz);
  float w = texture2D(uNoise, vec2(an * 0.9, rr * 0.5 + k.x)).r - 0.5,
    w2 = texture2D(uNoise, vec2(an * 2.6, rr * 1.2 + k.x * 0.3)).r - 0.5;
  E = normalize(E + vec3(cos(an), 0.3, sin(an)) * (w * 0.15 + w2 * 0.05));
  vec3 l = getReflectedSky(normalize(reflect(I, E) + vec3(0.0, 0.12, 0.0)));
  float f = pow(1.0 - abs(dot(E, I)), 2.0);
  vec3 b = mix(vec3(0.8, 0.78, 0.98), vec3(1.05, 0.7, 0.86), k.x * 0.8 + w * 0.5);
  z = l * b * 1.5 + b * vec3(0.09, 0.085, 0.14) + vec3(0.35, 0.45, 0.95) * f * 0.16;
  z *= 1.0 - 0.35 * smoothstep(0.3, 0.0, rr) * (1.0 - k.x);
  return z;
}
