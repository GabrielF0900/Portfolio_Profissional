varying vec2 vScreen;
uniform float uTime, uDensity, uAspect;
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float noise(vec2 p) {
  vec2 i = floor(p),
    f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1, 0)), f.x),
    mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x),
    f.y
  );
}
float fractalNoise(vec2 p) {
  float s = 0.0,
    a = 0.5;
  for (int i = 0; i < 5; i++) {
    s += a * noise(p);
    p =
      mat2(
         0.8, -0.6,
         0.6,  0.8
      ) *
      p *
      2.1;
    a *= 0.5;
  }
  return s;
}
void main() {
  vec2 p = vScreen * vec2(uAspect, 1.0);
  float a = 0.0,
    b = 0.0;
  for (int i = 0; i < 3; i++) {
    float t = fract(uTime * 0.3 + float(i) / 3.0),
      w = pow(sin(t * 3.14159), 2.0) * 0.667,
      z = mix(2.6, 0.55, t);
    vec2 q = p * z + float(i) * 7.3 + floor(uTime * 0.3 + float(i) / 3.0) * 3.1;
    float x = fractalNoise(q);
    a += w * x;
    b += w * fractalNoise(q * 2.1 + x * 1.8);
  }
  float d = smoothstep(1.0 - uDensity * 1.5, 1.45 - uDensity * 1.5, a * 0.55 + b * 0.65);
  d = max(d, smoothstep(0.72, 0.98, uDensity));
  vec3 c = mix(vec3(0.018, 0.036, 0.085), vec3(0.2, 0.28, 0.44), smoothstep(0.25, 0.8, b));
  c += vec3(0.9, 0.45, 0.18) * pow(a, 4.0) * 0.25;
  gl_FragColor = vec4(c, d);
}
