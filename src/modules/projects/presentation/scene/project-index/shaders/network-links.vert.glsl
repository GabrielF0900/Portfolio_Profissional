attribute float aOrder;
varying float vProgress, vOrder, vCloseness;
void main() {
  vProgress = uv.x;
  vOrder = aOrder;
  vec4 q = modelViewMatrix * vec4(position, 1.0);
  vCloseness = normalize(mat3(modelViewMatrix) * position).z;
  gl_Position = projectionMatrix * q;
}
