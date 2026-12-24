float hash3(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float noise3(vec3 x) {
  vec3 i = floor(x),
    f = fract(x);
  f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(
    mix(
      mix(hash3(i), hash3(i + vec3(1, 0, 0)), f.x),
      mix(hash3(i + vec3(0, 1, 0)), hash3(i + vec3(1, 1, 0)), f.x),
      f.y
    ),
    mix(
      mix(hash3(i + vec3(0, 0, 1)), hash3(i + vec3(1, 0, 1)), f.x),
      mix(hash3(i + vec3(0, 1, 1)), hash3(i + vec3(1, 1, 1)), f.x),
      f.y
    ),
    f.z
  );
}
float fractalNoise(vec3 p) {
  float s = 0.0,
    a = 0.5;
  for (int i = 0; i < 6; i++) {
    s += a * noise3(p);
    p =
      mat3(
         0.0 ,  0.8 ,  0.6 ,
        -0.8 ,  0.36, -0.48,
        -0.6 , -0.48,  0.64
      ) *
        p *
        2.03 +
      7.1;
    a *= 0.5;
  }
  return s;
}
float ridgedNoise(vec3 p) {
  float s = 0.0,
    a = 0.5;
  for (int i = 0; i < 5; i++) {
    s += a * (1.0 - abs(noise3(p) * 2.0 - 1.0));
    p = p * 2.07 + 3.7;
    a *= 0.5;
  }
  return s;
}
