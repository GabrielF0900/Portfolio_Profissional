varying vec3 n, w, o;
void main() {
  o = position;
  n = mat3(modelMatrix) * normal;
  w = (modelMatrix * vec4(position, 1.0)).xyz;
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}
