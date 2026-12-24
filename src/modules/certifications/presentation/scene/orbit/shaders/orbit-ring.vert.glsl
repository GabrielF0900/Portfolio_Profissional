varying vec2 vUv;
varying float vFacing, vScreenX;
void main() {
  vUv = uv;
  vec3 n = normalize(normalMatrix * normal),
    p = (modelViewMatrix * vec4(position, 1.0)).xyz;
  vFacing = abs(dot(n, normalize(-p)));
  gl_Position = projectionMatrix * vec4(p, 1.0);
  vScreenX = gl_Position.x / gl_Position.w;
}
