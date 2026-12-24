varying vec3 n, w, o;
uniform vec3 uSunDirection, uCameraPosition;
uniform float uOpacity;
float hash3(vec3 p) {
  return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453);
}
float noise3(vec3 p) {
  vec3 i = floor(p),
    f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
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
void main() {
  float t = noise3(o * 5.0) * 0.5 + noise3(o * 13.0) * 0.3 + noise3(o * 31.0) * 0.2;
  vec3 N = normalize(
      normalize(n) +
        (vec3(noise3(o * 17.0), noise3(o * 17.0 + 9.0), noise3(o * 17.0 + 21.0)) - 0.5) * 0.55
    ),
    v = normalize(uCameraPosition - w);
  float l = max(dot(N, uSunDirection), 0.0);
  vec3 c = mix(vec3(0.17, 0.13, 0.11), vec3(0.52, 0.44, 0.37), t);
  vec3 f = c * (vec3(1.0, 0.92, 0.82) * l * 1.9 + vec3(0.035, 0.055, 0.11));
  f += c * vec3(0.25, 0.45, 1.0) * pow(1.0 - max(dot(N, v), 0.0), 3.0) * 0.35;
  gl_FragColor = vec4(pow(1.0 - exp(-f * 1.5), vec3(0.72)), uOpacity);
}
