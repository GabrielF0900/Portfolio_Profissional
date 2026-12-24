uniform vec3 uColor;
uniform float uFormation;
void main() {
  gl_FragColor = vec4(uColor * smoothstep(0.7, 1.0, uFormation), 1.0);
}
