vec3 getSurfaceBump(vec3 o) {
  return (texture2D(uNoise, o.xy * 2.3 + o.z * 1.7).rgb - 0.5) * 1.5 +
  (texture2D(uNoise, o.zy * 5.1 + o.x).rgb - 0.5) * 0.7;
}
