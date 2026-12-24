varying vec3 vNormal, vViewPosition;
varying float vProgress;
void main() {
  vProgress = length(position.xz) / BEAM_LENGTH;
  vNormal = normalize(normalMatrix * normal);
  vec4 q = modelViewMatrix * vec4(position, 1.0);
  vViewPosition = q.xyz;
  gl_Position = projectionMatrix * q;
}
