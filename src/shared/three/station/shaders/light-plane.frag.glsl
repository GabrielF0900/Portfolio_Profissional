void main() {
  vec2 q = (vUv - 0.5) * 2.0;
  gl_FragColor = vec4(uColor * getLight(q, length(q)) * uOpacity, 1.0);
}
