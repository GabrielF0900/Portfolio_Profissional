uniform float uFormation, uCardIndex;
varying vec2 vUv;
void main() {
  vUv = uv;
  float e = smoothstep(0.45 + uCardIndex * 0.1, 0.75 + uCardIndex * 0.1, uFormation);
  gl_Position =
    projectionMatrix * modelViewMatrix * vec4(position + vec3(0.0, (1.0 - e) * 0.12, 0.0), 1.0);
}
