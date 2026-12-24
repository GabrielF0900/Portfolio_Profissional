vec3 getReflection(vec3 E, vec3 I, vec3 k, vec3 o, bool isBackFace) {
  vec3 z;
  vec3 r = reflect(I, E);
  r = normalize(
    r +
      vec3(sin(k.z * 40.0), cos(k.z * 57.0), 0.0) * 0.17 +
      (texture2D(uNoise, o.xy * 1.6).rgb - 0.5) * 0.16
  );
  float f = pow(1.0 - abs(dot(E, I)), 4.0);
  vec3 l = getReflectedSky(r);
  l = mix(l, vec3(dot(l, vec3(0.35, 0.5, 0.15))), 0.8);
  z = l * mix(vec3(2.1, 1.16, 0.33), vec3(1.2, 1.05, 0.8), f) + vec3(0.2, 0.092, 0.012);
  z *= mix(0.3, 1.0, k.x);
  if (isBackFace) z = vec3(0.05, 0.06, 0.09) + l * 0.1;
  return z;
}
