varying vec3 n, w;
varying vec2 u;
varying float k;
uniform vec3 uSunDirection, uCameraPosition;
uniform float uOpacity;
void main() {
  float s = smoothstep(-0.4, 0.1, dot(normalize(w), uSunDirection));
  float l = max(dot(normalize(n), uSunDirection), 0.0);
  vec3 v = normalize(uCameraPosition - w),
    h = normalize(uSunDirection + v);
  float e = pow(max(abs(dot(normalize(n), h)), 0.0), 22.0);
  vec2 g = abs(fract(u * vec2(3.0, 9.0)) - 0.5);
  float gr = step(0.44, max(g.x, g.y));
  vec3 c =
    k > 0.5
      ? mix(vec3(0.16, 0.27, 0.58), vec3(0.75, 0.86, 1.0), gr)
      : vec3(0.78, 0.82, 0.88);
  vec3 f = c * (0.3 + 0.95 * l * s) + vec3(1.0, 0.93, 0.8) * e * s * 0.9 + vec3(0.04, 0.09, 0.2);
  gl_FragColor = vec4(pow(f, vec3(0.75)), uOpacity);
}
