varying vec2 vUv;
uniform float uOpacity, uTime;
void main() {
  vec2 q = (vUv - 0.5) * 2.0;
  float d = length(q),
    a = atan(q.y, q.x),
    t = 0.88 + 0.12 * sin(uTime * 5.0);
  /* raios que giram devagar, coroa azul e miolo quente */
  float rays =
    pow(0.5 + 0.5 * sin(a * 7.0 + uTime * 0.7), 8.0) * 0.6 +
    pow(0.5 + 0.5 * sin(a * 11.0 - uTime * 0.9), 10.0) * 0.5;
  float w = fract(uTime * 0.5);
  vec3 c =
    vec3(1.0, 0.66, 0.34) * exp(-d * d * 30.0) * 0.9 +
    vec3(1.0) * exp(-d * d * 380.0) * 2.2 +
    vec3(0.2, 0.56, 1.0) * (exp(-d * d * 9.0) * 0.42 + rays * exp(-d * 6.5) * 0.7) +
    vec3(0.5, 0.82, 1.0) * exp(-abs(q.y) * 90.0) * exp(-abs(q.x) * 3.4) * 0.85 +
    vec3(0.4, 0.75, 1.0) * exp(-pow((d - w * 0.8) * 26.0, 2.0)) * (1.0 - w) * 0.35;
  gl_FragColor = vec4(c * t * uOpacity * smoothstep(1.0, 0.6, d), 1.0);
}
