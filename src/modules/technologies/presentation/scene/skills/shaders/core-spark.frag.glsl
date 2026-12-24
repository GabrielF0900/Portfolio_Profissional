uniform float uOpacity, uProgress;
varying float vProgress;
void main() {
  float head = uProgress * 1.6;
  float arc =
    smoothstep(head - 0.6, head - 0.1, vProgress + 0.02) *
    smoothstep(head + 0.25, head, vProgress);
  gl_FragColor = vec4(vec3(0.85, 1.2, 1.4) * arc * sin(uProgress * 3.1416) * 1.9 * uOpacity, 1.0);
}
