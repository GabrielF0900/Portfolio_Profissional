varying vec3 vNormal, vDirection;
uniform sampler2D uNoise;
uniform float uTime, uOpacity;
void main() {
  float w = texture2D(uNoise, vDirection.xy * 0.45 + uTime * vec2(0.05, 0.03)).r,
    z = texture2D(uNoise, vDirection.yx * 0.8 + w * 0.4 - uTime * 0.06).b;
  vec3 c = mix(vec3(0.02, 0.2, 0.62), vec3(0.25, 0.9, 1.0), smoothstep(0.35, 0.75, z));
  c +=
    vec3(0.9, 1.0, 1.0) * pow(z, 7.0) * 1.6 + vec3(0.3, 0.7, 1.0) * pow(1.0 - abs(vNormal.z), 2.5);
  gl_FragColor = vec4(c, uOpacity);
}
