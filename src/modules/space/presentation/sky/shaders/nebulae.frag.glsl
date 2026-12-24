varying vec3 vDirection;
uniform samplerCube uNebulaeMap;
uniform float uIntensity;
void main() {
  vec3 c = textureCube(uNebulaeMap, vDirection).rgb;
  c *= c;
  float l = max(dot(c, vec3(0.33)), 1e-4);
  c = max(mix(vec3(l), c, 1.25), 0.0) / l * pow(l, 0.8) * 1.45;
  float r = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  gl_FragColor = vec4(c * uIntensity + (r - 0.5) / 255.0, 1.0);
}
