attribute vec3 aLink;
varying vec3 vLink;
varying float vFacing;
void main() {
  vLink = aLink;
  vec3 q = (modelViewMatrix * vec4(position, 1.0)).xyz;
  vFacing = abs(dot(normalize(normalMatrix * normal), normalize(-q)));
  gl_Position = projectionMatrix * vec4(q, 1.0);
}
