varying vec3 vPosition;
varying float vCrest;
void main() {
  vec3 q = position;
  float d = length(q.xz - vec2(0.0, 12.0));
  vec3 o = waveField(q.xz, d * d * 0.004);
  vCrest = o.z * exp(-d * 0.01);
  q.y += vCrest;
  vPosition = q;
  gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.0);
}
