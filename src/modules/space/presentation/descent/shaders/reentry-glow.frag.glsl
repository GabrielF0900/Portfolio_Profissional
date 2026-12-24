varying vec2 vScreen;
uniform float uTime, uIntensity, uAspect;
float hash(float p) {
  return fract(sin(p * 127.1) * 43758.5453);
}
float noise(vec2 p) {
  vec2 i = floor(p),
    f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float q = i.x + i.y * 57.0;
  return mix(mix(hash(q), hash(q + 1.0), f.x), mix(hash(q + 57.0), hash(q + 58.0), f.x), f.y);
}
void main() {
  vec2 p = (vScreen - vec2(0.0, 0.1)) * vec2(mix(1.0, uAspect, 0.35), 1.0);
  float r = length(p),
    a = atan(p.y, abs(p.x));
  float s =
    noise(vec2(a * 9.0, r * 1.6 - uTime * 2.6)) * 0.6 +
    noise(vec2(a * 23.0, r * 2.4 - uTime * 4.0)) * 0.4;
  float b = smoothstep(0.55, 1.55, r + (s - 0.5) * 0.5);
  vec3 c = mix(vec3(1.0, 0.34, 0.1), vec3(1.0, 0.72, 0.42), b * s);
  gl_FragColor = vec4(c * b * (0.35 + 0.65 * s) * uIntensity * 0.3, 1.0);
}
