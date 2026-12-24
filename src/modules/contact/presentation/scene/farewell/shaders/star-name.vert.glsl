attribute vec4 aSeed;
attribute float aAccent;
uniform float uTime, uPixelScale, uProgress, uWidth, uHeight;
varying vec4 vColor;
varying float vGlint;
void main() {
  /* cada estrela chega na sua vez, em espiral, da esquerda para a direita */
  float delay = (position.x + 0.5) * 0.3 + aSeed.x * 0.2;
  float f = clamp((uProgress - delay) / 0.5, 0.0, 1.0);
  f = 1.0 - pow(1.0 - f, 3.0);
  float angle = aSeed.y * 6.283 + (1.0 - f) * 2.2;
  float radius = (1.0 - f) * (0.5 + 2.6 * aSeed.z);
  vec3 p = vec3(position.xy * uWidth + vec2(0.0, uHeight), -DISTANCE);
  p.xy += vec2(cos(angle), sin(angle) * 0.6) * radius;
  p.xy += vec2(sin(uTime * 0.5 + aSeed.y * 40.0), cos(uTime * 0.43 + aSeed.z * 40.0)) * 0.0018;
  gl_Position = projectionMatrix * vec4(p, 1.0);
  /* poucas estrelas grandes entre muitas pequenas */
  vGlint = smoothstep(0.972, 1.0, aSeed.w) * f;
  float twinkle = 0.74 + 0.26 * sin(uTime * (0.7 + 1.8 * aSeed.z) + aSeed.y * 50.0);
  gl_PointSize = uPixelScale * (3.4 + 1.6 * aSeed.z + 17.0 * vGlint);
  vec3 white = mix(vec3(0.7, 0.86, 1.0), vec3(1.0), aSeed.x);
  vec3 color = mix(white, vec3(1.0, 0.6, 0.28), max(aAccent, step(aSeed.z, 0.07)));
  vColor = vec4(color, smoothstep(0.0, 0.25, uProgress) * twinkle * (0.3 + 0.7 * f));
}
