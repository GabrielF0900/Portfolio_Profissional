varying vec2 vUv;
uniform sampler2D uPhoto;
uniform float uFormation;
void main() {
  vec4 c = texture2D(uPhoto, vUv);
  float b =
    smoothstep(0.0, 0.2, vUv.y) * smoothstep(0.0, 0.07, vUv.x) * smoothstep(1.0, 0.93, vUv.x);
  gl_FragColor = vec4(c.rgb, c.a * b * smoothstep(0.72, 1.0, uFormation));
}
