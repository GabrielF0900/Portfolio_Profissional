varying vec2 vUv;
varying vec3 vNormal, vWorldPosition;
uniform sampler2D uReflection;
uniform vec2 uScreenSize;
float getEdge(vec2 distanceToSeam, vec2 pixel) {
  vec2 e = smoothstep(vec2(0.488) - pixel, vec2(0.496), distanceToSeam);
  return max(e.x, e.y);
}
void main() {
  vec3 w = vWorldPosition, v = uCameraPosition - w;
  float d = length(v);
  v /= d;
  vec2 screen = gl_FragCoord.xy / uScreenSize;
  float fresnel = 0.13 + 0.8 * pow(1.0 - v.y, 4.0);
  /* reflexo nitido somado a um borrado, como em um piso encerado */
  vec3 reflection =
    textureLod(uReflection, screen, 1.0).rgb * 0.6 +
    textureLod(uReflection, screen + vec2(0.0, -0.006), 3.2).rgb * 0.4;
  float seam = getEdge(abs(fract(w.xz / 0.6) - 0.5), fwidth(w.xz / 0.6)) * exp(-d * 0.16);
  vec3 c = vec3(0.075, 0.105, 0.17) * (1.0 - seam * 0.55) * (1.0 - fresnel * 0.5);
  c += reflection * fresnel * (1.0 - seam * 0.6);

  float a = abs(w.x);
  if (w.z > CORRIDOR_END_Z) {
    /* linhas de luz ao pe das fileiras e o pulso que aponta o caminho */
    float line = abs(a - 2.13);
    float pulse = fract(w.z * 0.05 + uTime * 0.14);
    float comet = exp(-pulse * 9.0) * smoothstep(0.0, 0.05, pulse);
    c += vec3(0.14, 0.52, 1.0) *
      (smoothstep(0.024, 0.012, line) * (0.75 + comet) + exp(-line * 8.0) * (0.14 + 0.2 * comet));
    c += vec3(0.3, 0.66, 1.0) * comet * exp(-a * a * 60.0) * 0.32 * step(w.z, 4.0);
  } else {
    /* aneis em volta do nucleo */
    float radius = length(w.xz - vec2(0.0, CORE_Z));
    float wave = fract(radius * 0.16 - uTime * 0.12);
    c += vec3(0.18, 0.56, 1.0) *
      (smoothstep(0.03, 0.01, abs(radius - 2.7)) * 0.8 +
        smoothstep(0.02, 0.008, abs(radius - 3.1)) * 0.45 +
        exp(-radius * 0.8) * 0.4 +
        exp(-wave * 14.0) * smoothstep(0.0, 0.06, wave) * exp(-radius * 0.45) * 0.45);
  }
  gl_FragColor = vec4(mix(c, vec3(0.055, 0.125, 0.25), 1.0 - exp(-d * d * 0.0006)), 1.0);
}
