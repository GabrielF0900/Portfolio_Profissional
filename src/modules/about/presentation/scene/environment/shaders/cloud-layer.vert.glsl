attribute vec4 aPlacement;
attribute vec2 aVariation;
uniform float uTime;
varying vec2 vCorner, vPuffUv;
varying float vOpacity, vBrightness;
void main() {
  vec4 c =
    viewMatrix * vec4(aPlacement.xyz + vec3(sin(uTime * 0.05 + aVariation.x) * 9.0, 0.0, 0.0), 1.0);
  float d = length(c.xyz);
  vCorner = position.xy;
  float s = sin(aVariation.x),
    z = cos(aVariation.x);
  vec2 p = vec2(vCorner.x * z - vCorner.y * s, vCorner.x * s + vCorner.y * z);
  vPuffUv = p * 0.5 + 0.5;
  c.xy += vCorner * vec2(1.35, 0.8) * aPlacement.w;
  vOpacity = smoothstep(10.0, 62.0, d) * smoothstep(560.0, 300.0, d);
  vBrightness = aVariation.y;
  gl_Position = projectionMatrix * c;
}
