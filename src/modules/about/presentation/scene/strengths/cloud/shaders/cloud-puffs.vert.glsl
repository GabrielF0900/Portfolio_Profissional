attribute vec3 aNormal;
attribute vec2 aVariation;
uniform float uTime, uFormation, uPixelScale;
varying vec4 vColor;
varying vec3 vLightning;
varying float vOpacity, vRotation;
void main() {
  float e = smoothstep(aVariation.x * 0.45, aVariation.x * 0.45 + 0.5, uFormation);
  vec3 p =
    position * mix(1.55, 1.0, e) +
    vec3(
      sin(uTime * 0.21 + aVariation.x * 40.0),
      sin(uTime * 0.27 + aVariation.x * 70.0) * 0.6,
      0.0
    ) *
      0.022;
  p.y += (1.0 - e) * (aVariation.x - 0.6) * 0.5;
  float lu =
    dot(normalize(aNormal + vec3(0.0, 0.0, 0.25)), normalize(vec3(-0.42, 0.8, 0.42))) * 0.5 + 0.5;
  float al = smoothstep(-0.45, 0.62, p.y);
  vec3 b = mix(vec3(0.045, 0.075, 0.24), vec3(0.34, 0.5, 0.92), lu * al);
  b = mix(b, vec3(0.92, 0.95, 1.0), pow(lu * (0.3 + 0.7 * al), 2.4));
  b +=
    vec3(0.85, 0.3, 0.62) * smoothstep(0.1, 1.05, p.x) * (1.0 - lu) * 0.3 +
    vec3(0.12, 0.6, 0.85) * smoothstep(-0.2, -1.05, p.x) * (1.0 - lu) * 0.26;
  float f = 0.0;
  for (int i = 0; i < 3; i++) {
    float t = uTime * 0.42 + float(i) * 0.37,
      g = floor(t),
      w = fract(t);
    vec2 q = vec2(
      sin(g * 12.9 + float(i) * 4.0) * 0.75,
      cos(g * 7.7 + float(i) * 2.0) * 0.2 - 0.02
    );
    f += (exp(-w * 7.0) + exp(-abs(w - 0.22) * 26.0) * 0.7) * exp(-dot(p.xy - q, p.xy - q) * 11.0);
  }
  vLightning = vec3(0.42, 0.7, 1.0) * f * 0.95;
  vColor = vec4(b, 1.0);
  vOpacity = e * (0.62 + 0.2 * aVariation.x);
  vRotation = aVariation.x * 6.283;
  vec4 m = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * m;
  gl_PointSize =
    uPixelScale *
    900.0 *
    aVariation.y *
    2.15 *
    projectionMatrix[1][1] *
    0.5 *
    length(modelMatrix[0].xyz) /
    -m.z;
}
