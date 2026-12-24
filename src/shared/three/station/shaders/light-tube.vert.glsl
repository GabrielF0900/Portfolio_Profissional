varying vec2 vUv;
varying float vFacing;
void main() {
  vUv = uv;
  vec3 n = normalize(normalMatrix * normal),
    q = (modelViewMatrix * vec4(position, 1.0)).xyz;
  vFacing = abs(dot(n, normalize(-q)));
  gl_Position = projectionMatrix * vec4(q, 1.0);
}
